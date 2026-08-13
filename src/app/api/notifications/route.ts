import { apiSession } from "@/lib/api-guard";
import { prisma } from "@/lib/db";

export async function GET() {
  const auth = await apiSession();
  if (auth.error) return auth.error;

  const notifications = await prisma.notification.findMany({
    where: { userId: auth.session.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  return Response.json(
    notifications.map((item) => ({
      id: item.id,
      title: item.title,
      body: item.body,
      type: item.type,
      read: Boolean(item.readAt),
      createdAt: item.createdAt,
    })),
  );
}
