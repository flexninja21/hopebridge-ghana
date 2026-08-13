import { apiRole } from "@/lib/api-guard";
import { prisma } from "@/lib/db";
import { Roles } from "@/lib/status";

export async function GET(request: Request) {
  const auth = await apiRole([Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;

  const { searchParams } = new URL(request.url);
  const take = Math.min(Number(searchParams.get("limit") ?? 100), 200);

  const logs = await prisma.auditLog.findMany({
    include: { actor: { select: { fullName: true, role: true } } },
    orderBy: { createdAt: "desc" },
    take,
  });

  return Response.json(
    logs.map((log) => ({
      id: log.id,
      actor: log.actor?.fullName ?? "System",
      role: log.actor?.role ?? "SYSTEM",
      action: log.action,
      resource: log.resource,
      resourceId: log.resourceId,
      status: log.status,
      createdAt: log.createdAt,
    })),
  );
}
