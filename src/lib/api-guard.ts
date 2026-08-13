import { getSession, type SessionUser } from "@/lib/session";
import { jsonError } from "@/lib/http";
import type { Role } from "@/lib/status";

type AuthResult =
  | { session: SessionUser; error?: undefined }
  | { session?: undefined; error: Response };

export async function apiSession(): Promise<AuthResult> {
  const session = await getSession();
  if (!session) return { error: jsonError("Authentication required.", 401) };
  return { session };
}

export async function apiRole(roles: Role[]): Promise<AuthResult> {
  const result = await apiSession();
  if (result.error) return result;
  if (!roles.includes(result.session.role)) {
    return { error: jsonError("You do not have permission to perform this action.", 403) };
  }
  return { session: result.session };
}

