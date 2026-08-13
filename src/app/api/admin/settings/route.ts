import { apiRole } from "@/lib/api-guard";
import { prisma } from "@/lib/db";
import { Roles } from "@/lib/status";
import { writeAuditLog } from "@/lib/audit";
import { jsonError, parseJson } from "@/lib/http";

const KEYS = [
  "requireVerifiedDonor",
  "requireSameRegion",
  "requireActivePreference",
  "requireNotWithdrawn",
] as const;

export async function GET() {
  const auth = await apiRole([Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;
  const rows = await prisma.systemConfig.findMany();
  return Response.json(Object.fromEntries(rows.map((row) => [row.key, row.value])));
}

export async function PUT(request: Request) {
  const auth = await apiRole([Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;
  const body = await parseJson<Record<string, string>>(request);
  if (!body) return jsonError("Invalid settings payload.");

  for (const key of KEYS) {
    if (body[key] === "true" || body[key] === "false") {
      await prisma.systemConfig.upsert({
        where: { key },
        update: { value: body[key] },
        create: { key, value: body[key] },
      });
    }
  }

  await writeAuditLog({
    actorUserId: auth.session.id,
    action: "SETTINGS_UPDATED",
    resource: "SystemConfig",
    metadata: body,
  });

  return Response.json({ ok: true });
}
