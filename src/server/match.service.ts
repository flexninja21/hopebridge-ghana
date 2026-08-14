import { prisma } from "@/lib/db";
import {
  evaluatePreliminaryMatch,
  MATCHING_DISCLAIMER,
  type MatchingConfig,
} from "@/lib/matching";
import { writeAuditLog } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";
import { canAccessOrganisationMatch } from "@/lib/access-control";
import {
  asTransitionError,
  assertCaseTransition,
  CASE_STATUS_BY_REVIEW_ACTION,
  isMatchReviewable,
  nextMatchStatusForReview,
} from "@/lib/state-machine";
import {
  DonorStatuses,
  MatchStatuses,
  ReviewActions,
} from "@/lib/status";

async function loadMatchingConfig(): Promise<MatchingConfig> {
  const rows = await prisma.systemConfig.findMany();
  const map = Object.fromEntries(rows.map((row) => [row.key, row.value]));
  return {
    requireVerifiedDonor: map.requireVerifiedDonor !== "false",
    requireSameRegion: map.requireSameRegion !== "false",
    requireActivePreference: map.requireActivePreference !== "false",
    requireNotWithdrawn: map.requireNotWithdrawn !== "false",
  };
}

export async function runPreliminaryMatching(caseId: string, actorUserId: string) {
  const donationCase = await prisma.donationCase.findUnique({
    where: { id: caseId },
    include: {
      organType: true,
      organisation: { include: { staff: true } },
    },
  });
  if (!donationCase) return { error: "Case not found." as const };

  const config = await loadMatchingConfig();
  const donors = await prisma.donorProfile.findMany({
    include: { preferences: { include: { organType: true } } },
  });

  const created = [];
  for (const donor of donors) {
    const result = evaluatePreliminaryMatch(
      {
        donorId: donor.id,
        status: donor.status,
        regionId: donor.regionId,
        intendedOrganCodes: donor.preferences
          .filter((pref) => pref.intended)
          .map((pref) => pref.organType.code),
        withdrawn: Boolean(donor.withdrawnAt) || donor.status === DonorStatuses.WITHDRAWN,
      },
      {
        organCode: donationCase.organType.code,
        regionId: donationCase.regionId,
      },
      config,
    );

    if (!result.eligible) continue;

    const existing = await prisma.potentialMatch.findUnique({
      where: {
        caseId_donorProfileId: {
          caseId: donationCase.id,
          donorProfileId: donor.id,
        },
      },
    });
    if (existing) continue;

    const matchCount = await prisma.potentialMatch.count();
    const match = await prisma.potentialMatch.create({
      data: {
        matchRef: `HB-M-${String(matchCount + 1).padStart(5, "0")}`,
        caseId: donationCase.id,
        donorProfileId: donor.id,
        organTypeId: donationCase.organTypeId,
        regionId: donationCase.regionId,
        matchFactorsJson: JSON.stringify(result.factors),
        score: result.score,
        status: MatchStatuses.POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED,
      },
    });
    created.push(match);

    await notifyUser({
      userId: donor.userId,
      type: "POTENTIAL_MATCH_REVIEW",
      title: "Administrative review recorded",
      body: "Your donor record has been included in a hospital case review. A clinical team will confirm next steps. This does not mean you have been selected to donate.",
    });
  }

  for (const staff of donationCase.organisation.staff) {
    await notifyUser({
      userId: staff.userId,
      type: "POTENTIAL_MATCH_REVIEW",
      title: "Potential matches require clinical review",
      body: `${created.length} potential match${created.length === 1 ? "" : "es"} identified for ${donationCase.caseRef}. ${MATCHING_DISCLAIMER}`,
    });
  }

  await writeAuditLog({
    actorUserId,
    action: "PRELIMINARY_MATCHING_RUN",
    resource: "DonationCase",
    resourceId: donationCase.id,
    metadata: { created: created.length, disclaimer: MATCHING_DISCLAIMER },
  });

  return { createdCount: created.length, matches: created, disclaimer: MATCHING_DISCLAIMER };
}

export async function reviewMatch(input: {
  matchId: string;
  reviewerUserId: string;
  reviewerOrganisationId?: string;
  isSystemAdmin: boolean;
  action: keyof typeof ReviewActions | (typeof ReviewActions)[keyof typeof ReviewActions];
  notes?: string;
}) {
  const match = await prisma.potentialMatch.findUnique({
    where: { id: input.matchId },
    include: { donor: true, case: true },
  });
  if (!match) return { error: "Match not found." as const };
  if (
    !canAccessOrganisationMatch({
      isSystemAdmin: input.isSystemAdmin,
      staffOrganisationId: input.reviewerOrganisationId,
      matchOrganisationId: match.case.organisationId,
    })
  ) {
    return {
      error: "You do not have permission to review a match for another organisation.",
      status: 403,
    };
  }
  if (!isMatchReviewable(match.status)) {
    return {
      error: "This match is no longer open for clinical review.",
      status: 409,
    };
  }

  let nextStatus: string;
  try {
    nextStatus = nextMatchStatusForReview(match.status, input.action);
  } catch (error) {
    return (
      asTransitionError(error) ?? {
        error: "Unknown review action." as const,
      }
    );
  }

  let nextCaseStatus: string | undefined;
  const proposedCaseStatus = CASE_STATUS_BY_REVIEW_ACTION[input.action];
  if (proposedCaseStatus) {
    try {
      assertCaseTransition(match.case.status, proposedCaseStatus);
      nextCaseStatus = proposedCaseStatus;
    } catch (error) {
      if (!asTransitionError(error)) throw error;
    }
  }

  await prisma.$transaction([
    prisma.potentialMatch.update({
      where: { id: match.id },
      data: { status: nextStatus },
    }),
    prisma.matchReview.create({
      data: {
        matchId: match.id,
        reviewerUserId: input.reviewerUserId,
        action: input.action,
        notes: input.notes,
      },
    }),
    ...(nextCaseStatus
      ? [
          prisma.donationCase.update({
            where: { id: match.caseId },
            data: { status: nextCaseStatus },
          }),
        ]
      : []),
  ]);

  await notifyUser({
    userId: match.donor.userId,
    type: "REVIEW_STATUS_CHANGE",
    title: "Review status updated",
    body: "An authorised healthcare user updated a review linked to your donor record.",
  });

  await writeAuditLog({
    actorUserId: input.reviewerUserId,
    action: `MATCH_REVIEW_${input.action}`,
    resource: "PotentialMatch",
    resourceId: match.id,
    metadata: { notes: input.notes, nextStatus },
  });

  return { ok: true as const, status: nextStatus };
}

export async function getMatchForStaff(
  matchId: string,
  organisationId?: string,
  isSystemAdmin = false,
) {
  if (!isSystemAdmin && !organisationId) return null;

  return prisma.potentialMatch.findFirst({
    where: isSystemAdmin
      ? { id: matchId }
      : { id: matchId, case: { organisationId } },
    include: {
      organType: true,
      region: true,
      reviews: { include: { reviewer: { select: { fullName: true, role: true } } }, orderBy: { createdAt: "desc" } },
      case: {
        select: {
          caseRef: true,
          recipientRef: true,
          status: true,
          urgencyLabel: true,
          city: true,
          organisation: { select: { name: true, organisationRef: true, verificationStatus: true } },
        },
      },
      donor: {
        select: {
          registrationRef: true,
          status: true,
          city: true,
          preferredLanguage: true,
          dateOfBirth: true,
          region: { select: { name: true } },
          preferences: { include: { organType: true } },
        },
      },
    },
  });
}
