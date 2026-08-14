import { NextRequest } from "next/server";
import { donorRegisterSchema } from "@/lib/validations";
import { registerDonor } from "@/server/donor.service";
import { jsonError, parseJson, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  const limited = await rateLimit(`register:${ip ?? "unknown"}`, 5, 60_000);
  if (!limited.ok) {
    return jsonError("Too many registration attempts. Please wait a moment.", 429);
  }

  const body = await parseJson<unknown>(request);
  const parsed = donorRegisterSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError(parsed.error.issues[0]?.message ?? "Invalid registration data.");
  }

  const result = await registerDonor(parsed.data, ip);
  if ("error" in result) return jsonError(result.error);

  return Response.json(result, { status: 201 });
}
