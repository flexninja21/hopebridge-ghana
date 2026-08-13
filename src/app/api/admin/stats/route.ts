import { getAdminStats } from "@/server/admin.service";
import { apiRole } from "@/lib/api-guard";
import { Roles } from "@/lib/status";

export async function GET() {
  const auth = await apiRole([Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;
  return Response.json(await getAdminStats());
}
