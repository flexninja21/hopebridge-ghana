import { NextRequest } from "next/server";
import { login } from "@/server/auth.service";
import { loginSchema } from "@/lib/validations";
import { jsonError, parseJson, clientIp } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";

export async function POST(request: NextRequest) {
  const ip = clientIp(request);
  const body = await parseJson<unknown>(request);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return jsonError("Provide a valid email and password.");
  }

  const [ipLimit, accountLimit] = await Promise.all([
    rateLimit(`login:ip:${ip ?? "unknown"}`, 20),
    rateLimit(`login:email:${parsed.data.email.toLowerCase()}`, 8),
  ]);
  const limited = !ipLimit.ok ? ipLimit : accountLimit;
  if (!limited.ok) {
    return Response.json(
      { error: `Too many attempts. Try again in ${limited.retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(limited.retryAfterSec) } },
    );
  }

  const result = await login(parsed.data.email, parsed.data.password, ip);
  if ("error" in result) {
    return jsonError(result.error, 401);
  }

  return Response.json({
    user: {
      id: result.session.id,
      email: result.session.email,
      fullName: result.session.fullName,
      role: result.session.role,
    },
  });
}
