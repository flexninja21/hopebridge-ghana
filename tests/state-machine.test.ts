import { describe, expect, it } from "vitest";
import {
  IllegalTransitionError,
  allowedReviewActions,
  assertDonorTransition,
  assertMatchTransition,
  assertOrganisationTransition,
  isOpenMatchStatus,
  nextMatchStatusForReview,
  planMatchSupersessions,
  remainingSagaSteps,
} from "../src/lib/state-machine";
import {
  DonorStatuses,
  MatchStatuses,
  OrganisationStatuses,
  ReviewActions,
} from "../src/lib/status";

describe("donor state machine", () => {
  it("allows pending or verified donors to withdraw", () => {
    expect(() =>
      assertDonorTransition(
        DonorStatuses.REGISTERED_AWAITING_VERIFICATION,
        DonorStatuses.WITHDRAWN,
      ),
    ).not.toThrow();
    expect(() =>
      assertDonorTransition(DonorStatuses.VERIFIED_DONOR, DonorStatuses.WITHDRAWN),
    ).not.toThrow();
  });

  it("rejects verifying a withdrawn donor", () => {
    expect(() =>
      assertDonorTransition(DonorStatuses.WITHDRAWN, DonorStatuses.VERIFIED_DONOR),
    ).toThrow(IllegalTransitionError);
  });

  it("treats the same status as idempotent", () => {
    expect(() =>
      assertDonorTransition(DonorStatuses.WITHDRAWN, DonorStatuses.WITHDRAWN),
    ).not.toThrow();
  });
});

describe("organisation and match machines", () => {
  it("does not allow a verified organisation to return to pending", () => {
    expect(() =>
      assertOrganisationTransition(
        OrganisationStatuses.VERIFIED,
        OrganisationStatuses.PENDING_VERIFICATION,
      ),
    ).toThrow(IllegalTransitionError);
  });

  it("does not allow approval before clinical review starts", () => {
    expect(() =>
      nextMatchStatusForReview(
        MatchStatuses.POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED,
        ReviewActions.APPROVE_BY_HEALTHCARE_TEAM,
      ),
    ).toThrow(IllegalTransitionError);
  });

  it("allows start-review then healthcare-team approval", () => {
    const afterStart = nextMatchStatusForReview(
      MatchStatuses.POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED,
      ReviewActions.START_CLINICAL_REVIEW,
    );
    expect(afterStart).toBe(MatchStatuses.CLINICAL_REVIEW);
    expect(
      nextMatchStatusForReview(afterStart, ReviewActions.APPROVE_BY_HEALTHCARE_TEAM),
    ).toBe(MatchStatuses.APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM);
  });

  it("lists only legal review actions from the queued status", () => {
    const actions = allowedReviewActions(
      MatchStatuses.POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED,
    );
    expect(actions).toContain(ReviewActions.START_CLINICAL_REVIEW);
    expect(actions).not.toContain(ReviewActions.APPROVE_BY_HEALTHCARE_TEAM);
    expect(actions).not.toContain(ReviewActions.MARK_COMPLETED);
  });

  it("treats superseded matches as closed", () => {
    expect(isOpenMatchStatus(MatchStatuses.SUPERSEDED)).toBe(false);
    expect(() =>
      assertMatchTransition(
        MatchStatuses.SUPERSEDED,
        MatchStatuses.CLINICAL_REVIEW,
      ),
    ).toThrow(IllegalTransitionError);
  });
});

describe("withdraw saga plan", () => {
  it("supersedes open matches and skips terminal ones", () => {
    const plan = planMatchSupersessions([
      { id: "open", status: MatchStatuses.CLINICAL_REVIEW },
      { id: "approved", status: MatchStatuses.APPROVED_BY_AUTHORISED_HEALTHCARE_TEAM },
      { id: "done", status: MatchStatuses.COMPLETED },
      { id: "rejected", status: MatchStatuses.REJECTED_PRELIMINARY_MATCH },
      { id: "already", status: MatchStatuses.SUPERSEDED },
    ]);
    expect(plan.toSupersede).toEqual(["open", "approved"]);
    expect(plan.alreadyTerminal).toEqual(["done", "rejected", "already"]);
  });

  it("resumes from the first incomplete saga step", () => {
    expect(remainingSagaSteps(["supersede_matches"])).toEqual([
      "notify_staff",
      "notify_donor",
      "audit_compensation",
    ]);
  });
});
