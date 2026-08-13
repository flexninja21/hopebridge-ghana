import { NextRequest } from "next/server";
import { caseCreateSchema } from "@/lib/validations";
import { createDonationCase, listCasesForOrganisation } from "@/server/case.service";
import { jsonError, parseJson } from "@/lib/http";
import { apiRole } from "@/lib/api-guard";
import { prisma } from "@/lib/db";
import { Roles } from "@/lib/status";

export async function POST(request: NextRequest) {
  const auth = await apiRole([Roles.HEALTHCARE_STAFF]);
  if (auth.error) return auth.error;

  const staff = await prisma.healthcareStaff.findUnique({
    where: { userId: auth.session.id },
  });
  if (!staff) return jsonError("Staff profile not found.", 403);

  const parsed = caseCreateSchema.safeParse(await parseJson(request));
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid case data.");
  }

  const result = await createDonationCase({
    organisationId: staff.organisationId,
    createdByStaffId: staff.id,
    organTypeId: parsed.data.organTypeId,
    regionId: parsed.data.regionId,
    city: parsed.data.city,
    urgencyLabel: parsed.data.urgencyLabel,
    administrativeNotes: parsed.data.administrativeNotes,
    actorUserId: auth.session.id,
  });
  if ("error" in result) return jsonError(result.error);

  return Response.json(
    {
      caseRef: result.case.caseRef,
      recipientRef: result.case.recipientRef,
      matching: {
        createdCount: "createdCount" in result.matching ? result.matching.createdCount : 0,
        policy:
          "disclaimer" in result.matching
            ? result.matching.disclaimer
            : "Clinical review required.",
      },
    },
    { status: 201 },
  );
}

export async function GET() {
  const auth = await apiRole([Roles.HEALTHCARE_STAFF, Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;

  if (auth.session.role === Roles.SYSTEM_ADMIN) {
    const cases = await prisma.donationCase.findMany({
      include: { organType: true, region: true, organisation: true, matches: true },
      orderBy: { createdAt: "desc" },
    });
    return Response.json(cases.map(serializeCase));
  }

  const staff = await prisma.healthcareStaff.findUnique({
    where: { userId: auth.session.id },
  });
  if (!staff) return jsonError("Staff profile not found.", 403);
  const cases = await listCasesForOrganisation(staff.organisationId);
  return Response.json(cases.map(serializeCase));
}

function serializeCase(item: {
  caseRef: string;
  recipientRef: string;
  status: string;
  urgencyLabel: string;
  organType: { name: string };
  region: { name: string };
  matches: unknown[];
}) {
  return {
    caseRef: item.caseRef,
    recipientRef: item.recipientRef,
    organ: item.organType.name,
    region: item.region.name,
    status: item.status,
    urgencyLabel: item.urgencyLabel,
    potentialMatchCount: item.matches.length,
  };
}
