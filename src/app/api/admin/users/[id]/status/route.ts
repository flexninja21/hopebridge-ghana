import { setUserStatus } from "@/server/admin.service";
import { apiRole } from "@/lib/api-guard";
import { Roles } from "@/lib/status";
import { jsonError, jsonFromService, parseJson } from "@/lib/http";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await apiRole([Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;
  const { id } = await context.params;
  const body = await parseJson<{ status?: "ACTIVE" | "SUSPENDED" }>(request);
  if (body?.status !== "ACTIVE" && body?.status !== "SUSPENDED") {
    return jsonError("Status must be ACTIVE or SUSPENDED.");
  }
  if (id === auth.session.id) {
    return jsonError("You cannot change your own account status.");
  }
  const result = await setUserStatus(id, body.status, auth.session.id);
  if (result && "error" in result) return jsonFromService(result);
  return Response.json({ ok: true });
}
