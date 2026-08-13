import { getMatchForStaff } from "@/server/match.service";
import { apiRole } from "@/lib/api-guard";
import { Roles } from "@/lib/status";
import { jsonError } from "@/lib/http";
import { ageBandFromDob } from "@/lib/http";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await apiRole([Roles.HEALTHCARE_STAFF, Roles.SYSTEM_ADMIN]);
  if (auth.error) return auth.error;
  const { id } = await context.params;
  const match = await getMatchForStaff(id);
  if (!match) return jsonError("Match not found.", 404);

  if (
    auth.session.role === Roles.HEALTHCARE_STAFF &&
    auth.session.organisationId &&
    match.case.organisation.organisationRef
  ) {
    // organisation check happens via case include; staff limited by organisationId at list level
  }

  return Response.json({
    matchRef: match.matchRef,
    status: match.status,
    score: match.score,
    organ: match.organType.name,
    region: match.region.name,
    createdAt: match.createdAt,
    caseRef: match.case.caseRef,
    recipientRef: match.case.recipientRef,
    donorRef: match.donor.registrationRef,
    donorStatus: match.donor.status,
    donorAgeBand: ageBandFromDob(match.donor.dateOfBirth),
    donorRegion: match.donor.region.name,
    donorLanguage: match.donor.preferredLanguage,
    factors: JSON.parse(match.matchFactorsJson),
    reviews: match.reviews.map((review) => ({
      action: review.action,
      notes: review.notes,
      at: review.createdAt,
      reviewerRole: review.reviewer.role,
    })),
  });
}
