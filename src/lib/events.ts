export const DomainEventTypes = {
  DONOR_INTENTION_WITHDRAWN: "DONOR_INTENTION_WITHDRAWN",
} as const;

export const DomainEventStatuses = {
  PENDING: "PENDING",
  PROCESSED: "PROCESSED",
  FAILED: "FAILED",
} as const;

export type WithdrawEventPayload = {
  userId: string;
  registrationRef: string;
  reason: string;
  previousStatus: string;
  completedSteps: string[];
};
