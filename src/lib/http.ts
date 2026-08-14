export function buildRef(prefix: string, n: number): string {
  return `HB-${prefix}-${String(n).padStart(5, "0")}`;
}

export function ageBandFromDob(dateOfBirth: string): string {
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return "Age not available";
  const age = Math.floor(
    (Date.now() - dob.getTime()) / (365.25 * 24 * 60 * 60 * 1000),
  );
  if (age < 18) return "Under 18 (requires additional legal review)";
  if (age < 30) return "18–29";
  if (age < 45) return "30–44";
  if (age < 60) return "45–59";
  return "60+";
}

export function jsonError(message: string | undefined, status = 400) {
  return Response.json({ error: message ?? "Request failed." }, { status });
}

export function jsonFromService(result: { error?: string; status?: number | string }) {
  const httpStatus = typeof result.status === "number" ? result.status : 400;
  return jsonError(result.error, httpStatus);
}

export function clientIp(request: Request): string | null {
  // Vercel supplies x-vercel-forwarded-for after its trusted proxy. Retain the
  // standard forwarded header as a local-development fallback only.
  return (
    request.headers.get("x-vercel-forwarded-for") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    null
  );
}

export async function parseJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}
