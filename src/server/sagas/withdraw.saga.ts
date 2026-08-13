import { prisma } from "@/lib/db";
import { notifyUser } from "@/lib/notify";
import { writeAuditLog } from "@/lib/audit";
import { DomainEventStatuses, type WithdrawEventPayload } from "@/lib/events";
import {
  assertMatchTransition,
  planMatchSupersessions,
  remainingSagaSteps,
  type WithdrawSagaStep,
} from "@/lib/state-machine";
import { MatchStatuses, SagaActions } from "@/lib/status";

export const WITHDRAW_SAGA_MAX_ATTEMPTS = 5;

function parsePayload(json: string): WithdrawEventPayload {
  const parsed = JSON.parse(json) as WithdrawEventPayload;
  return {
    ...parsed,
    completedSteps: parsed.completedSteps ?? [],
  };
}

async function markStep(
  eventId: string,
  payload: WithdrawEventPayload,
  step: WithdrawSagaStep,
) {
  if (payload.completedSteps.includes(step)) return payload;
  const next: WithdrawEventPayload = {
    ...payload,
    completedSteps: [...payload.completedSteps, step],
  };
  await prisma.domainEvent.update({
    where: { id: eventId },
    data: { payloadJson: JSON.stringify(next) },
  });
  return next;
}

async function loadDonorMatches(userId: string) {
  return prisma.potentialMatch.findMany({
    where: { donor: { userId } },
    include: {
      case: { include: { organisation: { include: { staff: true } } } },
    },
  });
}

/**
 * Compensating saga for donor withdraw.
 * Consent is already committed as withdrawn and must not be rolled back.
 * Match supersession is idempotent; failed notifications are retried.
 */
export async function runWithdrawSaga(eventId: string, payloadJson: string) {
  let payload = parsePayload(payloadJson);
  let remaining = remainingSagaSteps(payload.completedSteps);

  if (remaining.includes("supersede_matches")) {
    const matches = await loadDonorMatches(payload.userId);
    const plan = planMatchSupersessions(matches);
    for (const match of matches) {
      if (!plan.toSupersede.includes(match.id)) continue;
      assertMatchTransition(match.status, MatchStatuses.SUPERSEDED);
      await prisma.$transaction([
        prisma.potentialMatch.update({
          where: { id: match.id },
          data: { status: MatchStatuses.SUPERSEDED },
        }),
        prisma.matchReview.create({
          data: {
            matchId: match.id,
            reviewerUserId: payload.userId,
            action: SagaActions.SUPERSEDE_BY_WITHDRAW,
            notes:
              "Compensating action: donor withdrew consent. The hospital case remains open.",
          },
        }),
      ]);
    }
    payload = await markStep(eventId, payload, "supersede_matches");
    remaining = remainingSagaSteps(payload.completedSteps);
  }

  const matches = await loadDonorMatches(payload.userId);

  if (remaining.includes("notify_staff")) {
    const staffIds = new Set<string>();
    for (const match of matches) {
      if (match.status !== MatchStatuses.SUPERSEDED) continue;
      for (const staff of match.case.organisation.staff) {
        staffIds.add(staff.userId);
      }
    }
    for (const userId of staffIds) {
      await notifyUser({
        userId,
        type: "MATCH_SUPERSEDED",
        title: "Potential match superseded",
        body: `Donor ${payload.registrationRef} withdrew consent. Linked potential matches were superseded. The case remains open for other candidates.`,
      });
    }
    payload = await markStep(eventId, payload, "notify_staff");
    remaining = remainingSagaSteps(payload.completedSteps);
  }

  if (remaining.includes("notify_donor")) {
    await notifyUser({
      userId: payload.userId,
      type: "CONSENT_WITHDRAWN",
      title: "Donor intention withdrawn",
      body: "Your donor intention has been withdrawn. Open potential matches were superseded. You will no longer be included in preliminary matching.",
    });
    payload = await markStep(eventId, payload, "notify_donor");
    remaining = remainingSagaSteps(payload.completedSteps);
  }

  if (remaining.includes("audit_compensation")) {
    await writeAuditLog({
      actorUserId: payload.userId,
      action: "WITHDRAW_SAGA_COMPLETED",
      resource: "DonorProfile",
      metadata: {
        registrationRef: payload.registrationRef,
        supersededMatches: matches
          .filter((match) => match.status === MatchStatuses.SUPERSEDED)
          .map((match) => match.matchRef),
      },
    });
    payload = await markStep(eventId, payload, "audit_compensation");
  }

  await prisma.domainEvent.update({
    where: { id: eventId },
    data: {
      status: DomainEventStatuses.PROCESSED,
      processedAt: new Date(),
      lastError: null,
      payloadJson: JSON.stringify(payload),
    },
  });
}
