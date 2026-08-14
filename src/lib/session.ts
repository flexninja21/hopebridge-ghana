import { cookies } from "next/headers";
import {
  SESSION_COOKIE,
  SESSION_MAX_AGE,
  createSessionToken,
  readSessionToken,
  type SessionUser,
} from "./session-token";
import { prisma } from "./db";
import { Roles, type Role } from "./status";
import { hasActiveAccount } from "./access-control";

export async function setSessionCookie(user: SessionUser) {
  const token = await createSessionToken(user);
  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
}

export async function clearSessionCookie() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
}

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const tokenSession = await readSessionToken(token);
  if (!tokenSession) return null;

  // The JWT identifies the session, but the database remains the authority for
  // current role, organisation membership, and suspension state. This makes a
  // suspension effective immediately instead of waiting for JWT expiry.
  const user = await prisma.user.findUnique({
    where: { id: tokenSession.id },
    include: { healthcareStaff: { select: { organisationId: true } } },
  });
  if (!user || !hasActiveAccount(user.status)) return null;

  return {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role as Role,
    organisationId: user.healthcareStaff?.organisationId,
  };
}

export async function requireSession(): Promise<SessionUser> {
  const session = await getSession();
  if (!session) {
    throw new Error("UNAUTHENTICATED");
  }
  return session;
}

export async function requireRole(roles: Role[]): Promise<SessionUser> {
  const session = await requireSession();
  if (!roles.includes(session.role)) {
    throw new Error("FORBIDDEN");
  }
  return session;
}

export type { SessionUser };
export { SESSION_COOKIE, Roles };
