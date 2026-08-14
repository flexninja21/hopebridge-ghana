import { NextRequest } from "next/server";
import { organisationRegisterSchema } from "@/lib/validations";
import { registerOrganisation } from "@/server/organisation.service";
import { jsonError, parseJson, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { apiRole } from "@/lib/api-guard";
import { prisma } from "@/lib/db";
import { Roles, OrganisationStatuses } from "@/lib/status";

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  const limited = await rateLimit(`organisations:${ip ?? "unknown"}`, 3, 60_000);
  if (!limited.ok) return jsonError("Too many registration attempts. Please wait a moment.", 429);
  const body = await parseJson<unknown>(request);
  const parsed = organisationRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid organisation data.");
  }
  const result = await registerOrganisation(parsed.data, ip);
  if ("error" in result) return jsonError(result.error);
  return Response.json(result, { status: 201 });
}

export async function GET() {
  const auth = await apiRole([Roles.SYSTEM_ADMIN, Roles.HEALTHCARE_STAFF]);
  if (auth.error) return auth.error;

  const where =
    auth.session.role === Roles.HEALTHCARE_STAFF
      ? { verificationStatus: OrganisationStatuses.VERIFIED }
      : {};

  const organisations = await prisma.healthcareOrganisation.findMany({
    where,
    include: { region: true },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(
    organisations.map((org) => ({
      organisationRef: org.organisationRef,
      name: org.name,
      facilityType: org.facilityType,
      region: org.region.name,
      city: org.city,
      verificationStatus: org.verificationStatus,
    })),
  );
}
