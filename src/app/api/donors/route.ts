import { NextRequest } from "next/server";
import { donorRegisterSchema } from "@/lib/validations";
import { registerDonor } from "@/server/donor.service";
import { jsonError, parseJson, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { apiRole } from "@/lib/api-guard";
import { prisma } from "@/lib/db";
import { Roles } from "@/lib/status";

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  const limited = await rateLimit(`donors:${ip ?? "unknown"}`, 5);
  if (!limited.ok) return jsonError("Too many attempts.", 429);

  const body = await parseJson<unknown>(request);
  const parsed = donorRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid data.");
  }
  const result = await registerDonor(parsed.data, ip);
  if ("error" in result) return jsonError(result.error);
  return Response.json(result, { status: 201 });
}

export async function GET() {
  const auth = await apiRole([Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;

  const donors = await prisma.donorProfile.findMany({
    include: {
      region: true,
      preferences: { include: { organType: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(
    donors.map((donor) => ({
      registrationRef: donor.registrationRef,
      status: donor.status,
      region: donor.region.name,
      city: donor.city,
      organs: donor.preferences.map((pref) => pref.organType.name),
    })),
  );
}
