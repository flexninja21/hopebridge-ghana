import { SignJWT, jwtVerify } from "jose";
import type { Role } from "./status";

export const SESSION_COOKIE = "hopebridge_session";
export const SESSION_MAX_AGE = 60 * 60 * 8;

export type SessionUser = {
  id: string;
  email: string;
  fullName: string;
  role: Role;
  organisationId?: string;
};

function secret() {
  const value = process.env.SESSION_SECRET;
  if (!value || value.length < 32) {
    throw new Error("SESSION_SECRET must be set and at least 32 characters.");
  }
  return new TextEncoder().encode(value);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT(user)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE}s`)
    .setSubject(user.id)
    .sign(secret());
}

export async function readSessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, secret());
    if (!payload.id || !payload.email || !payload.role || !payload.fullName) {
      return null;
    }
    return {
      id: String(payload.id),
      email: String(payload.email),
      fullName: String(payload.fullName),
      role: payload.role as Role,
      organisationId: payload.organisationId
        ? String(payload.organisationId)
        : undefined,
    };
  } catch {
    return null;
  }
}
