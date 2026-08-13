export const Roles = {
  DONOR: "DONOR",
  HEALTHCARE_STAFF: "HEALTHCARE_STAFF",
  SYSTEM_ADMIN: "SYSTEM_ADMIN",
} as const;

export type Role = (typeof Roles)[keyof typeof Roles];

export const UserStatuses = {
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
} as const;

export const DonorStatuses = {
  REGISTERED_AWAITING_VERIFICATION: "REGISTERED_AWAITING_VERIFICATION",
  VERIFIED_DONOR: "VERIFIED_DONOR",
  WITHDRAWN: "WITHDRAWN",
} as const;

export const OrganisationStatuses = {
  PENDING_VERIFICATION: "PENDING_VERIFICATION",
  VERIFIED: "VERIFIED",
  REJECTED: "REJECTED",
} as const;

export const CaseStatuses = {
  ACTIVE: "ACTIVE",
  CLINICAL_REVIEW: "CLINICAL_REVIEW",
  APPROVED_BY_HEALTHCARE_TEAM: "APPROVED_BY_HEALTHCARE_TEAM",
  COMPLETED: "COMPLETED",
  WITHDRAWN: "WITHDRAWN",
} as const;

export const MatchStatuses = {
  POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED:
    "POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED",
  CLINICAL_REVIEW: "CLINICAL_REVIEW",
  FURTHER_REVIEW: "FURTHER_REVIEW",
  ADDITIONAL_VERIFICATION_REQUESTED: "ADDITIONAL_VERIFICATION_REQUESTED",
  REJECTED_PRELIMINARY_MATCH: "REJECTED_PRELIMINARY_MATCH",
  APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM:
    "APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM",
  COMPLETED: "COMPLETED",
  SUPERSEDED: "SUPERSEDED",
} as const;

export const ReviewActions = {
  START_CLINICAL_REVIEW: "START_CLINICAL_REVIEW",
  REQUEST_ADDITIONAL_VERIFICATION: "REQUEST_ADDITIONAL_VERIFICATION",
  REJECT_PRELIMINARY_MATCH: "REJECT_PRELIMINARY_MATCH",
  MARK_FOR_FURTHER_REVIEW: "MARK_FOR_FURTHER_REVIEW",
  APPROVE_BY_HEALTHCARE_TEAM: "APPROVE_BY_HEALTHCARE_TEAM",
  MARK_COMPLETED: "MARK_COMPLETED",
} as const;

export const SagaActions = {
  SUPERSEDE_BY_WITHDRAW: "SUPERSEDE_BY_WITHDRAW",
} as const;

export const ConsentStatuses = {
  GIVEN: "GIVEN",
  WITHDRAWN: "WITHDRAWN",
} as const;

export function labelFor(status: string): string {
  const labels: Record<string, string> = {
    DONOR: "Donor",
    HEALTHCARE_STAFF: "Healthcare staff",
    SYSTEM_ADMIN: "System administrator",
    ACTIVE: "Active",
    SUSPENDED: "Suspended",
    REGISTERED_AWAITING_VERIFICATION: "Registered — Awaiting Verification",
    VERIFIED_DONOR: "Verified Donor",
    WITHDRAWN: "Withdrawn",
    PENDING_VERIFICATION: "Pending Verification",
    VERIFIED: "Verified",
    REJECTED: "Rejected",
    CLINICAL_REVIEW: "Clinical Review",
    APPROVED_BY_HEALTHCARE_TEAM: "Approved by Authorised Healthcare Team",
    COMPLETED: "Completed",
    POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED:
      "Potential Match — Requires Clinical Review",
    FURTHER_REVIEW: "Marked for Further Review",
    ADDITIONAL_VERIFICATION_REQUESTED: "Additional Verification Requested",
    REJECTED_PRELIMINARY_MATCH: "Preliminary Match Rejected",
    APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM:
      "Approved by Authorised Healthcare Team",
    SUPERSEDED: "Superseded — donor withdrew consent",
    SUPERSEDE_BY_WITHDRAW: "Superseded by donor withdraw",
    START_CLINICAL_REVIEW: "Start Clinical Review",
    REQUEST_ADDITIONAL_VERIFICATION: "Request Additional Verification",
    REJECT_PRELIMINARY_MATCH: "Reject Preliminary Match",
    MARK_FOR_FURTHER_REVIEW: "Mark for Further Review",
    APPROVE_BY_HEALTHCARE_TEAM: "Mark approved by healthcare team",
    MARK_COMPLETED: "Mark completed",
    GIVEN: "Consent recorded",
    ROUTINE: "Routine",
    TIME_SENSITIVE: "Time-sensitive (administrative)",
  };
  return labels[status] ?? status.replaceAll("_", " ");
}

export function statusTone(
  status: string,
): "neutral" | "pending" | "success" | "danger" | "review" {
  if (
    [
      DonorStatuses.VERIFIED_DONOR,
      OrganisationStatuses.VERIFIED,
      CaseStatuses.COMPLETED,
      MatchStatuses.COMPLETED,
      UserStatuses.ACTIVE,
    ].includes(status as never)
  ) {
    return "success";
  }
  if (
    [
      DonorStatuses.REGISTERED_AWAITING_VERIFICATION,
      OrganisationStatuses.PENDING_VERIFICATION,
      MatchStatuses.POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED,
      MatchStatuses.FURTHER_REVIEW,
      MatchStatuses.ADDITIONAL_VERIFICATION_REQUESTED,
    ].includes(status as never)
  ) {
    return "pending";
  }
  if (
    [
      CaseStatuses.CLINICAL_REVIEW,
      MatchStatuses.CLINICAL_REVIEW,
      MatchStatuses.APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM,
      CaseStatuses.APPROVED_BY_HEALTHCARE_TEAM,
    ].includes(status as never)
  ) {
    return "review";
  }
  if (
    [
      DonorStatuses.WITHDRAWN,
      OrganisationStatuses.REJECTED,
      MatchStatuses.REJECTED_PRELIMINARY_MATCH,
      MatchStatuses.SUPERSEDED,
      UserStatuses.SUSPENDED,
    ].includes(status as never)
  ) {
    return "danger";
  }
  return "neutral";
}
