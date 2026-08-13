import { prisma } from "./db";

type AuditInput = {
  actorUserId?: string | null;
  action: string;
  resource: string;
  resourceId?: string;
  status?: "SUCCESS" | "FAILURE";
  metadata?: Record<string, unknown>;
  ipAddress?: string | null;
};

export async function writeAuditLog(input: AuditInput) {
  await prisma.auditLog.create({
    data: {
      actorUserId: input.actorUserId ?? null,
      action: input.action,
      resource: input.resource,
      resourceId: input.resourceId,
      status: input.status ?? "SUCCESS",
      metadata: input.metadata ? JSON.stringify(sanitizeMetadata(input.metadata)) : null,
      ipAddress: input.ipAddress ?? null,
    },
  });
}

function sanitizeMetadata(metadata: Record<string, unknown>) {
  const blocked = ["password", "passwordHash", "token", "secret"];
  const copy: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(metadata)) {
    if (blocked.some((item) => key.toLowerCase().includes(item))) continue;
    copy[key] = value;
  }
  return copy;
}
