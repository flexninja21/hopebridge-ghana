import { prisma } from "@/lib/db";
import {
  DomainEventStatuses,
  DomainEventTypes,
  type WithdrawEventPayload,
} from "@/lib/events";
import { runWithdrawSaga, WITHDRAW_SAGA_MAX_ATTEMPTS } from "./sagas/withdraw.saga";

export async function appendDomainEvent(input: {
  type: string;
  aggregate: string;
  aggregateId: string;
  payload: unknown;
}) {
  return prisma.domainEvent.create({
    data: {
      type: input.type,
      aggregate: input.aggregate,
      aggregateId: input.aggregateId,
      payloadJson: JSON.stringify(input.payload),
      status: DomainEventStatuses.PENDING,
    },
  });
}

async function markFailed(eventId: string, attempts: number, error: unknown) {
  const message = error instanceof Error ? error.message : "Unknown saga error";
  const exhausted = attempts + 1 >= WITHDRAW_SAGA_MAX_ATTEMPTS;
  await prisma.domainEvent.update({
    where: { id: eventId },
    data: {
      attempts: { increment: 1 },
      lastError: message,
      status: exhausted ? DomainEventStatuses.FAILED : DomainEventStatuses.PENDING,
    },
  });
}

export async function processDomainEvent(eventId: string) {
  const event = await prisma.domainEvent.findUnique({ where: { id: eventId } });
  if (!event) return { error: "Domain event not found." as const };
  if (event.status === DomainEventStatuses.PROCESSED) {
    return { ok: true as const, skipped: true };
  }

  try {
    if (event.type === DomainEventTypes.DONOR_INTENTION_WITHDRAWN) {
      await runWithdrawSaga(event.id, event.payloadJson);
    } else {
      throw new Error(`Unhandled domain event type: ${event.type}`);
    }
    return { ok: true as const };
  } catch (error) {
    await markFailed(event.id, event.attempts, error);
    return { ok: true as const, compensationPending: true as const };
  }
}

export async function processPendingDomainEvents(limit = 20) {
  const pending = await prisma.domainEvent.findMany({
    where: { status: DomainEventStatuses.PENDING },
    orderBy: { createdAt: "asc" },
    take: limit,
  });
  const results = [];
  for (const event of pending) {
    results.push(await processDomainEvent(event.id));
  }
  return results;
}

export function withdrawPayload(input: {
  userId: string;
  registrationRef: string;
  reason: string;
  previousStatus: string;
}): WithdrawEventPayload {
  return { ...input, completedSteps: [] };
}
