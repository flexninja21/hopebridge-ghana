import { notFound, redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { StatusBadge } from "@/components/StatusBadge";
import { getMatchForStaff } from "@/server/match.service";
import { ageBandFromDob } from "@/lib/http";
import { MATCHING_DISCLAIMER } from "@/lib/matching";
import { labelFor } from "@/lib/status";
import { allowedReviewActions, isMatchReviewable } from "@/lib/state-machine";
import MatchReviewForm from "./review-form";

export default async function MatchDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getSession();
  if (!session) redirect("/login");
  const { id } = await params;
  const match = await getMatchForStaff(id);
  if (!match) notFound();

  const factors = JSON.parse(match.matchFactorsJson) as {
    code: string;
    label: string;
    matched: boolean;
  }[];

  return (
    <AppShell role={session.role} name={session.fullName}>
      <PageIntro eyebrow="Match review" title={match.matchRef}>
        {MATCHING_DISCLAIMER}
      </PageIntro>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-5 space-y-2 text-sm">
          <Row label="Required organ" value={match.organType.name} />
          <Row label="Donor reference" value={match.donor.registrationRef} />
          <Row label="Recipient / case" value={`${match.case.recipientRef} / ${match.case.caseRef}`} />
          <Row label="Region" value={match.region.name} />
          <div className="flex items-center justify-between gap-4">
            <span className="text-[var(--ol-muted)]">Review status</span>
            <StatusBadge status={match.status} />
          </div>
          <Row label="Donor verification" value={labelFor(match.donor.status)} />
          <Row label="Age band" value={ageBandFromDob(match.donor.dateOfBirth)} />
          <Row
            label="Created"
            value={match.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Accra" })}
          />
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Match factors</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {factors.map((factor) => (
              <li key={factor.code} className="flex justify-between gap-3">
                <span>{factor.label}</span>
                <strong className={factor.matched ? "text-[var(--ol-primary)]" : "text-[var(--ol-clay)]"}>
                  {factor.matched ? "Yes" : "No"}
                </strong>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <div className="mt-6">
        <MatchReviewForm
          matchId={match.id}
          actions={allowedReviewActions(match.status)}
          reviewable={isMatchReviewable(match.status)}
        />
      </div>
      <div className="card mt-6 p-5">
        <h2 className="font-semibold">Review history</h2>
        <ul className="mt-3 space-y-2 text-sm text-[var(--ol-muted)]">
          {match.reviews.map((review) => (
            <li key={review.id}>
              {labelFor(review.action)} · {review.reviewer.role} ·{" "}
              {review.createdAt.toLocaleString("en-GB", { timeZone: "Africa/Accra" })}
              {review.notes ? ` — ${review.notes}` : ""}
            </li>
          ))}
          {match.reviews.length === 0 && <li>No review actions yet.</li>}
        </ul>
      </div>
    </AppShell>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <span className="text-[var(--ol-muted)]">{label}</span>
      <span className="text-right font-medium">{value}</span>
    </div>
  );
}
