import { apiSession } from "@/lib/api-guard";
import { prisma } from "@/lib/db";
import { jsonError } from "@/lib/http";

export async function POST(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await apiSession();
  if (auth.error) return auth.error;
  const { id } = await context.params;

  const notification = await prisma.notification.findFirst({
    where: { id, userId: auth.session.id },
  });
  if (!notification) return jsonError("Notification not found.", 404);

  await prisma.notification.update({
    where: { id },
    data: { readAt: new Date() },
  });
  return Response.json({ ok: true });
}
