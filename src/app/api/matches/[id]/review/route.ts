import { NextRequest } from "next/server";
import { reviewMatch } from "@/server/match.service";
import { matchReviewSchema } from "@/lib/validations";
import { jsonError, jsonFromService, parseJson } from "@/lib/http";
import { apiRole } from "@/lib/api-guard";
import { Roles } from "@/lib/status";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await apiRole([Roles.HEALTHCARE_STAFF, Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;
  const { id } = await context.params;
  const parsed = matchReviewSchema.safeParse(await parseJson(request));
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid review.");
  }

  const result = await reviewMatch({
    matchId: id,
    reviewerUserId: auth.session.id,
    reviewerOrganisationId: auth.session.organisationId,
    isSystemAdmin: auth.session.role === Roles.SYSTEM_ADMIN,
    action: parsed.data.action,
    notes: parsed.data.notes,
  });
  if (result.error) return jsonFromService(result);
  return Response.json(result);
}
