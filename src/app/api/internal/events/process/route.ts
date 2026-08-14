import { timingSafeEqual } from "node:crypto";
import { processPendingDomainEvents } from "@/server/events";
import { jsonError } from "@/lib/http";

export const runtime = "nodejs";

function hasValidCronSecret(request: Request) {
  const secret = process.env.CRON_SECRET;
  const supplied = request.headers.get("authorization");
  if (!secret || !supplied) return false;

  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(supplied);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

/** Called by Vercel Cron. Never expose this retry worker to browser sessions. */
export async function GET(request: Request) {
  if (!hasValidCronSecret(request)) return jsonError("Unauthorized.", 401);

  const results = await processPendingDomainEvents(50);
  return Response.json({ processed: results.length });
}
