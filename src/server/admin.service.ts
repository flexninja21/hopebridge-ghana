import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";
import { asTransitionError, assertDonorTransition, assertUserTransition } from "@/lib/state-machine";
import { DonorStatuses } from "@/lib/status";

export async function verifyDonor(
  donorProfileId: string,
  reviewerUserId: string,
  decision: "VERIFIED" | "REJECTED",
  notes?: string,
) {
  const donor = await prisma.donorProfile.findUnique({ where: { id: donorProfileId } });
  if (!donor) return { error: "Donor not found." as const };

  const nextStatus =
    decision === "VERIFIED"
      ? DonorStatuses.VERIFIED_DONOR
      : DonorStatuses.REGISTERED_AWAITING_VERIFICATION;

  try {
    assertDonorTransition(donor.status, nextStatus);
  } catch (error) {
    return (
      asTransitionError(error) ?? { error: "Could not update donor status." as const }
    );
  }

  await prisma.$transaction([
    prisma.donorProfile.update({
      where: { id: donorProfileId },
      data: {
        status: nextStatus,
      },
    }),
    prisma.verificationRecord.create({
      data: {
        entityType: "DONOR",
        entityId: donorProfileId,
        reviewerUserId,
        decision,
        notes,
      },
    }),
  ]);

  await notifyUser({
    userId: donor.userId,
    type: "DONOR_VERIFICATION",
    title:
      decision === "VERIFIED"
        ? "Donor registration verified"
        : "Additional verification needed",
    body:
      decision === "VERIFIED"
        ? `Your registration ${donor.registrationRef} has been verified on the Hopebridge Ghana registry.`
        : "An administrator requested changes before verification can be completed.",
  });

  await writeAuditLog({
    actorUserId: reviewerUserId,
    action: decision === "VERIFIED" ? "DONOR_VERIFIED" : "DONOR_VERIFICATION_REJECTED",
    resource: "DonorProfile",
    resourceId: donorProfileId,
    metadata: { notes, status: nextStatus },
  });

  return { ok: true as const };
}

export async function getAdminStats() {
  const [
    totalDonors,
    verifiedDonors,
    pendingDonors,
    organisations,
    pendingOrgs,
    matchesAwaiting,
    activeCases,
    completedCases,
    withdrawn,
  ] = await Promise.all([
    prisma.donorProfile.count(),
    prisma.donorProfile.count({ where: { status: DonorStatuses.VERIFIED_DONOR } }),
    prisma.donorProfile.count({
      where: { status: DonorStatuses.REGISTERED_AWAITING_VERIFICATION },
    }),
    prisma.healthcareOrganisation.count({ where: { verificationStatus: "VERIFIED" } }),
    prisma.healthcareOrganisation.count({
      where: { verificationStatus: "PENDING_VERIFICATION" },
    }),
    prisma.potentialMatch.count({
      where: { status: "POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED" },
    }),
    prisma.donationCase.count({ where: { status: "ACTIVE" } }),
    prisma.donationCase.count({ where: { status: "COMPLETED" } }),
    prisma.donorProfile.count({ where: { status: DonorStatuses.WITHDRAWN } }),
  ]);

  const donorsByRegion = await prisma.donorProfile.groupBy({
    by: ["regionId"],
    _count: { _all: true },
  });
  const regions = await prisma.region.findMany();
  const regionMap = Object.fromEntries(regions.map((region) => [region.id, region.name]));

  return {
    totalDonors,
    verifiedDonors,
    pendingDonors,
    organisations,
    pendingOrgs,
    matchesAwaiting,
    activeCases,
    completedCases,
    withdrawn,
    donorsByRegion: donorsByRegion.map((row) => ({
      region: regionMap[row.regionId] ?? "Unknown",
      count: row._count._all,
    })),
  };
}

export async function setUserStatus(
  userId: string,
  status: "ACTIVE" | "SUSPENDED",
  actorUserId: string,
) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return { error: "User not found." as const };
  try {
    assertUserTransition(user.status, status);
  } catch (error) {
    return (
      asTransitionError(error) ?? { error: "Could not update user status." as const }
    );
  }
  await prisma.user.update({ where: { id: userId }, data: { status } });
  await writeAuditLog({
    actorUserId,
    action: status === "SUSPENDED" ? "USER_SUSPENDED" : "USER_REACTIVATED",
    resource: "User",
    resourceId: userId,
  });
  await notifyUser({
    userId,
    type: "ACCOUNT",
    title: status === "SUSPENDED" ? "Account suspended" : "Account reactivated",
    body:
      status === "SUSPENDED"
        ? "A system administrator suspended this account."
        : "A system administrator reactivated this account.",
  });
  return { ok: true as const };
}
