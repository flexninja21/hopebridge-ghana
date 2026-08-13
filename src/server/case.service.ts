import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import { CaseStatuses, OrganisationStatuses } from "@/lib/status";
import { runPreliminaryMatching } from "./match.service";

export async function createDonationCase(input: {
  organisationId: string;
  createdByStaffId: string;
  organTypeId: string;
  regionId: string;
  city?: string;
  urgencyLabel: "ROUTINE" | "TIME_SENSITIVE";
  administrativeNotes?: string;
  actorUserId: string;
}) {
  const organisation = await prisma.healthcareOrganisation.findUnique({
    where: { id: input.organisationId },
  });
  if (!organisation || organisation.verificationStatus !== OrganisationStatuses.VERIFIED) {
    return { error: "Only verified healthcare organisations can create cases." as const };
  }

  const caseCount = await prisma.donationCase.count();
  const recipientCount = await prisma.donationCase.count();
  const caseRef = `HB-C-${String(caseCount + 1).padStart(5, "0")}`;
  const recipientRef = `HB-R-${String(recipientCount + 1).padStart(5, "0")}`;

  const donationCase = await prisma.donationCase.create({
    data: {
      caseRef,
      organisationId: input.organisationId,
      createdByStaffId: input.createdByStaffId,
      organTypeId: input.organTypeId,
      regionId: input.regionId,
      city: input.city,
      recipientRef,
      status: CaseStatuses.ACTIVE,
      urgencyLabel: input.urgencyLabel,
      administrativeNotes: input.administrativeNotes,
    },
  });

  await writeAuditLog({
    actorUserId: input.actorUserId,
    action: "CASE_CREATED",
    resource: "DonationCase",
    resourceId: donationCase.id,
    metadata: { caseRef, recipientRef },
  });

  const matching = await runPreliminaryMatching(donationCase.id, input.actorUserId);

  return { case: donationCase, matching };
}

export async function listCasesForOrganisation(organisationId: string) {
  return prisma.donationCase.findMany({
    where: { organisationId },
    include: {
      organType: true,
      region: true,
      matches: true,
    },
    orderBy: { createdAt: "desc" },
  });
}
