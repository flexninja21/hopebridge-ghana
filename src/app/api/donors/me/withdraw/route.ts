import { withdrawDonorIntention } from "@/server/donor.service";
import { apiRole } from "@/lib/api-guard";
import { Roles } from "@/lib/status";
import { jsonError, parseJson } from "@/lib/http";

export async function POST(request: Request) {
  const auth = await apiRole([Roles.DONOR]);
  if (auth.error) return auth.error;
  const body = (await parseJson<{ reason?: string }>(request)) ?? {};
  const result = await withdrawDonorIntention(auth.session.id, body.reason);
  if ("error" in result) return jsonError(result.error);
  return Response.json({ ok: true });
}
