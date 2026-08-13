export type MatchFactor = {
  code: string;
  label: string;
  matched: boolean;
  required: boolean;
};

export type MatchingConfig = {
  requireVerifiedDonor: boolean;
  requireSameRegion: boolean;
  requireActivePreference: boolean;
  requireNotWithdrawn: boolean;
};

export const DEFAULT_MATCHING_CONFIG: MatchingConfig = {
  requireVerifiedDonor: true,
  requireSameRegion: true,
  requireActivePreference: true,
  requireNotWithdrawn: true,
};

export type MatchingCandidate = {
  donorId: string;
  status: string;
  regionId: string;
  intendedOrganCodes: string[];
  withdrawn: boolean;
};

export type MatchingCase = {
  organCode: string;
  regionId: string;
};

export type PreliminaryMatchResult = {
  eligible: boolean;
  score: number;
  factors: MatchFactor[];
};

/**
 * Configurable matching filter.
 * Clinical suitability is confirmed by authorised healthcare professionals.
 */
export function evaluatePreliminaryMatch(
  candidate: MatchingCandidate,
  donationCase: MatchingCase,
  config: MatchingConfig = DEFAULT_MATCHING_CONFIG,
): PreliminaryMatchResult {
  const factors: MatchFactor[] = [
    {
      code: "ORGAN_PREFERENCE",
      label: "Donor stated intention includes the requested organ/tissue",
      matched: candidate.intendedOrganCodes.includes(donationCase.organCode),
      required: config.requireActivePreference,
    },
    {
      code: "VERIFIED_STATUS",
      label: "Donor registration has been administratively verified",
      matched: candidate.status === "VERIFIED_DONOR",
      required: config.requireVerifiedDonor,
    },
    {
      code: "NOT_WITHDRAWN",
      label: "Donor intention has not been withdrawn",
      matched: !candidate.withdrawn && candidate.status !== "WITHDRAWN",
      required: config.requireNotWithdrawn,
    },
    {
      code: "SAME_REGION",
      label: "Donor region matches the case region (administrative proximity)",
      matched: candidate.regionId === donationCase.regionId,
      required: config.requireSameRegion,
    },
  ];

  const eligible = factors.every((factor) => !factor.required || factor.matched);
  const score = factors.filter((factor) => factor.matched).length * 25;

  return { eligible, score, factors };
}

export const MATCHING_DISCLAIMER =
  "Potential matches are queued for clinical review. Transplant suitability is confirmed by authorised healthcare professionals.";
