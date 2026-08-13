import { getSession } from "@/lib/session";
import { logout } from "@/server/auth.service";

export async function POST() {
  const session = await getSession();
  await logout(session?.id);
  return Response.json({ ok: true });
}
