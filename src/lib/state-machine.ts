import {
  CaseStatuses,
  DonorStatuses,
  MatchStatuses,
  OrganisationStatuses,
  ReviewActions,
  UserStatuses,
} from "./status";

export class IllegalTransitionError extends Error {
  readonly status = 409;

  constructor(
    public readonly machine: string,
    public readonly from: string,
    public readonly to: string,
  ) {
    super(`Illegal ${machine} transition: ${from} → ${to}`);
    this.name = "IllegalTransitionError";
  }
}

const DONOR_TRANSITIONS: Record<string, readonly string[]> = {
  [DonorStatuses.REGISTERED_AWAITING_VERIFICATION]: [
    DonorStatuses.VERIFIED_DONOR,
    DonorStatuses.WITHDRAWN,
  ],
  [DonorStatuses.VERIFIED_DONOR]: [DonorStatuses.WITHDRAWN],
  [DonorStatuses.WITHDRAWN]: [],
};

const ORGANISATION_TRANSITIONS: Record<string, readonly string[]> = {
  [OrganisationStatuses.PENDING_VERIFICATION]: [
    OrganisationStatuses.VERIFIED,
    OrganisationStatuses.REJECTED,
  ],
  [OrganisationStatuses.VERIFIED]: [],
  [OrganisationStatuses.REJECTED]: [],
};

const USER_TRANSITIONS: Record<string, readonly string[]> = {
  [UserStatuses.ACTIVE]: [UserStatuses.SUSPENDED],
  [UserStatuses.SUSPENDED]: [UserStatuses.ACTIVE],
};

const CASE_TRANSITIONS: Record<string, readonly string[]> = {
  [CaseStatuses.ACTIVE]: [
    CaseStatuses.CLINICAL_REVIEW,
    CaseStatuses.WITHDRAWN,
    CaseStatuses.COMPLETED,
  ],
  [CaseStatuses.CLINICAL_REVIEW]: [
    CaseStatuses.ACTIVE,
    CaseStatuses.APPROVED_BY_HEALTHCARE_TEAM,
    CaseStatuses.COMPLETED,
    CaseStatuses.WITHDRAWN,
  ],
  [CaseStatuses.APPROVED_BY_HEALTHCARE_TEAM]: [
    CaseStatuses.COMPLETED,
    CaseStatuses.CLINICAL_REVIEW,
    CaseStatuses.WITHDRAWN,
  ],
  [CaseStatuses.COMPLETED]: [],
  [CaseStatuses.WITHDRAWN]: [],
};

const MATCH_TRANSITIONS: Record<string, readonly string[]> = {
  [MatchStatuses.POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED]: [
    MatchStatuses.CLINICAL_REVIEW,
    MatchStatuses.FURTHER_REVIEW,
    MatchStatuses.ADDITIONAL_VERIFICATION_REQUESTED,
    MatchStatuses.REJECTED_PRELIMINARY_MATCH,
    MatchStatuses.SUPERSEDED,
  ],
  [MatchStatuses.CLINICAL_REVIEW]: [
    MatchStatuses.FURTHER_REVIEW,
    MatchStatuses.ADDITIONAL_VERIFICATION_REQUESTED,
    MatchStatuses.REJECTED_PRELIMINARY_MATCH,
    MatchStatuses.APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM,
    MatchStatuses.SUPERSEDED,
  ],
  [MatchStatuses.FURTHER_REVIEW]: [
    MatchStatuses.CLINICAL_REVIEW,
    MatchStatuses.ADDITIONAL_VERIFICATION_REQUESTED,
    MatchStatuses.REJECTED_PRELIMINARY_MATCH,
    MatchStatuses.APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM,
    MatchStatuses.SUPERSEDED,
  ],
  [MatchStatuses.ADDITIONAL_VERIFICATION_REQUESTED]: [
    MatchStatuses.CLINICAL_REVIEW,
    MatchStatuses.FURTHER_REVIEW,
    MatchStatuses.REJECTED_PRELIMINARY_MATCH,
    MatchStatuses.SUPERSEDED,
  ],
  [MatchStatuses.APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM]: [
    MatchStatuses.COMPLETED,
    MatchStatuses.CLINICAL_REVIEW,
    MatchStatuses.SUPERSEDED,
  ],
  [MatchStatuses.REJECTED_PRELIMINARY_MATCH]: [],
  [MatchStatuses.COMPLETED]: [],
  [MatchStatuses.SUPERSEDED]: [],
};

export const OPEN_MATCH_STATUSES = [
  MatchStatuses.POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED,
  MatchStatuses.CLINICAL_REVIEW,
  MatchStatuses.FURTHER_REVIEW,
  MatchStatuses.ADDITIONAL_VERIFICATION_REQUESTED,
  MatchStatuses.APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM,
] as const;

export const REVIEW_ACTION_STATUS: Record<string, string> = {
  [ReviewActions.START_CLINICAL_REVIEW]: MatchStatuses.CLINICAL_REVIEW,
  [ReviewActions.REQUEST_ADDITIONAL_VERIFICATION]:
    MatchStatuses.ADDITIONAL_VERIFICATION_REQUESTED,
  [ReviewActions.REJECT_PRELIMINARY_MATCH]:
    MatchStatuses.REJECTED_PRELIMINARY_MATCH,
  [ReviewActions.MARK_FOR_FURTHER_REVIEW]: MatchStatuses.FURTHER_REVIEW,
  [ReviewActions.APPROVE_BY_HEALTHCARE_TEAM]:
    MatchStatuses.APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM,
  [ReviewActions.MARK_COMPLETED]: MatchStatuses.COMPLETED,
};

export const CASE_STATUS_BY_REVIEW_ACTION: Record<string, string> = {
  [ReviewActions.START_CLINICAL_REVIEW]: CaseStatuses.CLINICAL_REVIEW,
  [ReviewActions.APPROVE_BY_HEALTHCARE_TEAM]:
    CaseStatuses.APPROVED_BY_HEALTHCARE_TEAM,
  [ReviewActions.MARK_COMPLETED]: CaseStatuses.COMPLETED,
  [ReviewActions.REJECT_PRELIMINARY_MATCH]: CaseStatuses.ACTIVE,
};

export type WithdrawSagaStep =
  | "supersede_matches"
  | "notify_staff"
  | "notify_donor"
  | "audit_compensation";

export const WITHDRAW_SAGA_STEPS: readonly WithdrawSagaStep[] = [
  "supersede_matches",
  "notify_staff",
  "notify_donor",
  "audit_compensation",
];

function transition(
  machine: string,
  from: string,
  to: string,
  graph: Record<string, readonly string[]>,
) {
  if (from === to) return;
  const allowed = graph[from];
  if (!allowed?.includes(to)) {
    throw new IllegalTransitionError(machine, from, to);
  }
}

export function assertDonorTransition(from: string, to: string) {
  transition("donor", from, to, DONOR_TRANSITIONS);
}

export function assertOrganisationTransition(from: string, to: string) {
  transition("organisation", from, to, ORGANISATION_TRANSITIONS);
}

export function assertUserTransition(from: string, to: string) {
  transition("user", from, to, USER_TRANSITIONS);
}

export function assertCaseTransition(from: string, to: string) {
  transition("case", from, to, CASE_TRANSITIONS);
}

export function assertMatchTransition(from: string, to: string) {
  transition("match", from, to, MATCH_TRANSITIONS);
}

export function isOpenMatchStatus(status: string): boolean {
  return (OPEN_MATCH_STATUSES as readonly string[]).includes(status);
}

export function isMatchReviewable(status: string): boolean {
  return isOpenMatchStatus(status);
}

export function allowedReviewActions(fromStatus: string): string[] {
  return Object.entries(REVIEW_ACTION_STATUS)
    .filter(([, to]) => fromStatus === to || MATCH_TRANSITIONS[fromStatus]?.includes(to))
    .map(([action]) => action);
}

export function nextMatchStatusForReview(fromStatus: string, action: string): string {
  const to = REVIEW_ACTION_STATUS[action];
  if (!to) {
    throw new IllegalTransitionError("match", fromStatus, action);
  }
  assertMatchTransition(fromStatus, to);
  return to;
}

export function planMatchSupersessions(matches: { id: string; status: string }[]) {
  const toSupersede: string[] = [];
  const alreadyTerminal: string[] = [];
  for (const match of matches) {
    if (isOpenMatchStatus(match.status)) {
      toSupersede.push(match.id);
    } else {
      alreadyTerminal.push(match.id);
    }
  }
  return { toSupersede, alreadyTerminal };
}

export function remainingSagaSteps(completed: string[]): WithdrawSagaStep[] {
  return WITHDRAW_SAGA_STEPS.filter((step) => !completed.includes(step));
}

export function asTransitionError(
  error: unknown,
): { error: string; status: number } | null {
  if (error instanceof IllegalTransitionError) {
    return { error: error.message, status: error.status };
  }
  return null;
}
