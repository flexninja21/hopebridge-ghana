import { prisma } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/password";
import { setSessionCookie, clearSessionCookie, type SessionUser } from "@/lib/session";
import { writeAuditLog } from "@/lib/audit";
import { UserStatuses } from "@/lib/status";

export async function login(email: string, password: string, ip?: string | null) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    include: { healthcareStaff: true },
  });

  if (!user) {
    await writeAuditLog({
      action: "LOGIN_FAILED",
      resource: "User",
      status: "FAILURE",
      metadata: { email },
      ipAddress: ip,
    });
    return { error: "Invalid email or password." as const };
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    await writeAuditLog({
      actorUserId: user.id,
      action: "LOGIN_FAILED",
      resource: "User",
      resourceId: user.id,
      status: "FAILURE",
      ipAddress: ip,
    });
    return { error: "Invalid email or password." as const };
  }

  if (user.status === UserStatuses.SUSPENDED) {
    return {
      error:
        "This account is not active. Healthcare organisations must be verified before staff can sign in." as const,
    };
  }

  const session: SessionUser = {
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role as SessionUser["role"],
    organisationId: user.healthcareStaff?.organisationId,
  };

  await prisma.user.update({
    where: { id: user.id },
    data: { lastLoginAt: new Date() },
  });
  await setSessionCookie(session);
  await writeAuditLog({
    actorUserId: user.id,
    action: "LOGIN",
    resource: "User",
    resourceId: user.id,
    ipAddress: ip,
  });

  return { session };
}

export async function logout(userId?: string) {
  await clearSessionCookie();
  if (userId) {
    await writeAuditLog({
      actorUserId: userId,
      action: "LOGOUT",
      resource: "User",
      resourceId: userId,
    });
  }
}

export { hashPassword };
