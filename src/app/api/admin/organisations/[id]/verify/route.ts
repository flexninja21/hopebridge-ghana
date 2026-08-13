import { NextRequest } from "next/server";
import { verifyOrganisation } from "@/server/organisation.service";
import { verificationSchema } from "@/lib/validations";
import { jsonError, jsonFromService, parseJson } from "@/lib/http";
import { apiRole } from "@/lib/api-guard";
import { Roles } from "@/lib/status";

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await apiRole([Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;
  const { id } = await context.params;
  const parsed = verificationSchema.safeParse(await parseJson(request));
  if (!parsed.success) return jsonError("Provide a valid decision.");
  const result = await verifyOrganisation(
    id,
    auth.session.id,
    parsed.data.decision,
    parsed.data.notes,
  );
  if ("error" in result) return jsonFromService(result);
  return Response.json({ ok: true });
}
