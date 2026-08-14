import { createHash } from "node:crypto";
import { prisma } from "@/lib/db";

/**
 * Shared, persistent rate limit suitable for Vercel's multi-instance runtime.
 * Keys are hashed before storage so email addresses and IPs are not retained.
 */
export async function rateLimit(
  key: string,
  limit = 8,
  windowMs = 60_000,
): Promise<{ ok: boolean; retryAfterSec: number }> {
  const now = Date.now();
  const resetAt = new Date(now + windowMs);
  const hashedKey = createHash("sha256").update(key).digest("hex");

  const bucket = await prisma.$transaction(async (tx) => {
    const current = await tx.rateLimitWindow.findUnique({ where: { key: hashedKey } });
    if (!current || current.resetAt.getTime() <= now) {
      return tx.rateLimitWindow.upsert({
        where: { key: hashedKey },
        update: { count: 1, resetAt },
        create: { key: hashedKey, count: 1, resetAt },
      });
    }
    return tx.rateLimitWindow.update({
      where: { key: hashedKey },
      data: { count: { increment: 1 } },
    });
  });

  if (bucket.count > limit) {
    return {
      ok: false,
      retryAfterSec: Math.max(1, Math.ceil((bucket.resetAt.getTime() - now) / 1000)),
    };
  }

  return { ok: true, retryAfterSec: 0 };
}
