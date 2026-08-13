import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { writeAuditLog } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";
import {
  OrganisationStatuses,
  Roles,
  UserStatuses,
} from "@/lib/status";
import { asTransitionError, assertOrganisationTransition } from "@/lib/state-machine";
import type { organisationRegisterSchema } from "@/lib/validations";
import type { z } from "zod";

type OrgInput = z.infer<typeof organisationRegisterSchema>;

export async function registerOrganisation(input: OrgInput, ip?: string | null) {
  const existingUser = await prisma.user.findUnique({
    where: { email: input.staffEmail.toLowerCase() },
  });
  if (existingUser) {
    return { error: "A user with this staff email already exists." as const };
  }

  const count = await prisma.healthcareOrganisation.count();
  const organisationRef = `HB-H-${String(count + 1).padStart(5, "0")}`;

  const organisation = await prisma.healthcareOrganisation.create({
    data: {
      organisationRef,
      name: input.name,
      facilityType: input.facilityType,
      regionId: input.regionId,
      city: input.city,
      address: input.address,
      officialContactName: input.officialContactName,
      telephone: input.telephone,
      email: input.email.toLowerCase(),
      authorisedRepName: input.authorisedRepName,
      authorisedRepRole: input.authorisedRepRole,
      verificationStatus: OrganisationStatuses.PENDING_VERIFICATION,
      staff: {
        create: {
          jobTitle: input.staffJobTitle,
          user: {
            create: {
              email: input.staffEmail.toLowerCase(),
              phone: input.staffPhone,
              passwordHash: await hashPassword(input.password),
              fullName: input.staffFullName,
              role: Roles.HEALTHCARE_STAFF,
              status: UserStatuses.SUSPENDED,
            },
          },
        },
      },
    },
  });

  await writeAuditLog({
    action: "ORGANISATION_REGISTERED",
    resource: "HealthcareOrganisation",
    resourceId: organisation.id,
    metadata: { organisationRef },
    ipAddress: ip,
  });

  return {
    organisationRef,
    status: OrganisationStatuses.PENDING_VERIFICATION,
  };
}

export async function verifyOrganisation(
  organisationId: string,
  reviewerUserId: string,
  decision: "VERIFIED" | "REJECTED",
  notes?: string,
) {
  const organisation = await prisma.healthcareOrganisation.findUnique({
    where: { id: organisationId },
    include: { staff: true },
  });
  if (!organisation) return { error: "Organisation not found." as const };

  const verificationStatus =
    decision === "VERIFIED"
      ? OrganisationStatuses.VERIFIED
      : OrganisationStatuses.REJECTED;

  try {
    assertOrganisationTransition(organisation.verificationStatus, verificationStatus);
  } catch (error) {
    return (
      asTransitionError(error) ?? {
        error: "Could not update organisation status." as const,
      }
    );
  }

  await prisma.$transaction([
    prisma.healthcareOrganisation.update({
      where: { id: organisationId },
      data: { verificationStatus, verificationNotes: notes },
    }),
    prisma.verificationRecord.create({
      data: {
        entityType: "ORGANISATION",
        entityId: organisationId,
        reviewerUserId,
        decision,
        notes,
      },
    }),
    ...organisation.staff.map((staff) =>
      prisma.user.update({
        where: { id: staff.userId },
        data: {
          status:
            decision === "VERIFIED"
              ? UserStatuses.ACTIVE
              : UserStatuses.SUSPENDED,
        },
      }),
    ),
  ]);

  for (const staff of organisation.staff) {
    await notifyUser({
      userId: staff.userId,
      type: "ORGANISATION_VERIFICATION",
      title:
        decision === "VERIFIED"
          ? "Organisation verified"
          : "Organisation verification declined",
      body:
        decision === "VERIFIED"
          ? "Your healthcare organisation has been verified. You may now use case and match-review features. Access to donor identity remains restricted."
          : "Verification was not approved. Contact the system administrator if this needs review.",
    });
  }

  await writeAuditLog({
    actorUserId: reviewerUserId,
    action:
      decision === "VERIFIED"
        ? "ORGANISATION_VERIFIED"
        : "ORGANISATION_REJECTED",
    resource: "HealthcareOrganisation",
    resourceId: organisationId,
    metadata: { notes },
  });

  return { ok: true as const };
}
