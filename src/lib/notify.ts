import { prisma } from "./db";

export type NotificationType =
  | "DONOR_REGISTRATION"
  | "DONOR_VERIFICATION"
  | "PROFILE_UPDATE"
  | "ORGANISATION_VERIFICATION"
  | "POTENTIAL_MATCH_REVIEW"
  | "REVIEW_STATUS_CHANGE"
  | "MATCH_SUPERSEDED"
  | "CONSENT_WITHDRAWN"
  | "ACCOUNT";

/**
 * In-app notification provider.
 * Email/SMS can later replace this module with a Ghana-appropriate provider
 * without changing callers.
 */
export async function notifyUser(input: {
  userId: string;
  title: string;
  body: string;
  type: NotificationType;
}) {
  await prisma.notification.create({
    data: input,
  });
}
