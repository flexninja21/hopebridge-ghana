import { apiRole } from "@/lib/api-guard";
import { prisma } from "@/lib/db";
import { Roles } from "@/lib/status";

export async function GET() {
  const auth = await apiRole([Roles.HEALTHCARE_STAFF, Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;

  const where =
    auth.session.role === Roles.HEALTHCARE_STAFF && auth.session.organisationId
      ? { case: { organisationId: auth.session.organisationId } }
      : {};

  const matches = await prisma.potentialMatch.findMany({
    where,
    include: {
      organType: true,
      region: true,
      case: { select: { caseRef: true, recipientRef: true } },
      donor: { select: { registrationRef: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(
    matches.map((match) => ({
      matchRef: match.matchRef,
      organ: match.organType.name,
      region: match.region.name,
      donorRef: match.donor.registrationRef,
      donorStatus: match.donor.status,
      caseRef: match.case.caseRef,
      recipientRef: match.case.recipientRef,
      status: match.status,
      score: match.score,
      createdAt: match.createdAt,
    })),
  );
}
