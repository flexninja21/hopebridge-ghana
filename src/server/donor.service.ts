import { prisma } from "@/lib/db";
import { hashPassword } from "@/lib/password";
import { writeAuditLog } from "@/lib/audit";
import { notifyUser } from "@/lib/notify";
import { CONSENT_STATEMENTS, CONSENT_VERSION } from "@/lib/ghana";
import { DomainEventTypes } from "@/lib/events";
import { asTransitionError, assertDonorTransition } from "@/lib/state-machine";
import { DonorStatuses, Roles, UserStatuses, ConsentStatuses } from "@/lib/status";
import { setSessionCookie } from "@/lib/session";
import { processDomainEvent, withdrawPayload } from "@/server/events";
import type { donorRegisterSchema } from "@/lib/validations";
import type { z } from "zod";

type DonorInput = z.infer<typeof donorRegisterSchema>;

export async function registerDonor(input: DonorInput, ip?: string | null) {
  const existing = await prisma.user.findUnique({
    where: { email: input.email.toLowerCase() },
  });
  if (existing) {
    return { error: "An account with this email already exists." as const };
  }

  const organs = await prisma.organType.findMany({
    where: { code: { in: input.organCodes }, active: true },
  });
  if (organs.length !== input.organCodes.length) {
    return { error: "One or more selected organs are not recognised." as const };
  }

  const count = await prisma.donorProfile.count();
  const registrationRef = `HB-D-${String(count + 1).padStart(5, "0")}`;

  const user = await prisma.user.create({
    data: {
      email: input.email.toLowerCase(),
      phone: input.phone,
      passwordHash: await hashPassword(input.password),
      fullName: input.fullName,
      role: Roles.DONOR,
      status: UserStatuses.ACTIVE,
      donorProfile: {
        create: {
          registrationRef,
          dateOfBirth: input.dateOfBirth,
          regionId: input.regionId,
          city: input.city,
          preferredLanguage: input.preferredLanguage,
          status: DonorStatuses.REGISTERED_AWAITING_VERIFICATION,
          consentStatus: ConsentStatuses.GIVEN,
          profileCompleteness: 85,
          nextOfKin: {
            create: {
              fullName: input.nextOfKinName,
              relationship: input.nextOfKinRelationship,
              phone: input.nextOfKinPhone,
              email: input.nextOfKinEmail || null,
            },
          },
          preferences: {
            create: organs.map((organ) => ({
              organTypeId: organ.id,
              intended: true,
            })),
          },
          consents: {
            create: {
              version: CONSENT_VERSION,
              statementsJson: JSON.stringify(CONSENT_STATEMENTS),
            },
          },
        },
      },
    },
    include: { donorProfile: true },
  });

  await notifyUser({
    userId: user.id,
    type: "DONOR_REGISTRATION",
    title: "Donor intention registered",
    body: `Your donor intention has been recorded under ${registrationRef}. An administrator will verify your registration shortly.`,
  });

  await writeAuditLog({
    actorUserId: user.id,
    action: "DONOR_REGISTERED",
    resource: "DonorProfile",
    resourceId: user.donorProfile?.id,
    metadata: { registrationRef },
    ipAddress: ip,
  });

  await setSessionCookie({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    role: Roles.DONOR,
  });

  return {
    registrationRef,
    status: DonorStatuses.REGISTERED_AWAITING_VERIFICATION,
    userId: user.id,
  };
}

export async function getDonorByUserId(userId: string) {
  return prisma.donorProfile.findUnique({
    where: { userId },
    include: {
      region: true,
      nextOfKin: true,
      preferences: { include: { organType: true } },
      consents: { orderBy: { acceptedAt: "desc" }, take: 1 },
      user: { select: { email: true, fullName: true, phone: true, status: true } },
    },
  });
}

export async function updateDonorPreferences(
  userId: string,
  input: {
    organCodes: string[];
    preferredLanguage: string;
    city: string;
    regionId: string;
  },
) {
  const donor = await prisma.donorProfile.findUnique({ where: { userId } });
  if (!donor) return { error: "Donor profile not found." as const };
  if (donor.status === DonorStatuses.WITHDRAWN) {
    return { error: "Withdrawn registrations cannot be updated." as const };
  }

  const organs = await prisma.organType.findMany({
    where: { code: { in: input.organCodes }, active: true },
  });

  await prisma.$transaction([
    prisma.donorPreference.deleteMany({ where: { donorProfileId: donor.id } }),
    prisma.donorPreference.createMany({
      data: organs.map((organ) => ({
        donorProfileId: donor.id,
        organTypeId: organ.id,
        intended: true,
      })),
    }),
    prisma.donorProfile.update({
      where: { id: donor.id },
      data: {
        preferredLanguage: input.preferredLanguage,
        city: input.city,
        regionId: input.regionId,
        profileCompleteness: 90,
      },
    }),
  ]);

  await notifyUser({
    userId,
    type: "PROFILE_UPDATE",
    title: "Donor preferences updated",
    body: "Your stated donation preferences were updated. This does not change any clinical decision.",
  });
  await writeAuditLog({
    actorUserId: userId,
    action: "DONOR_PREFERENCES_UPDATED",
    resource: "DonorProfile",
    resourceId: donor.id,
  });

  return { ok: true as const };
}

export async function withdrawDonorIntention(userId: string, reason?: string) {
  const donor = await prisma.donorProfile.findUnique({ where: { userId } });
  if (!donor) return { error: "Donor profile not found." as const };
  if (donor.status === DonorStatuses.WITHDRAWN) {
    return { error: "This donor intention has already been withdrawn." as const };
  }

  try {
    assertDonorTransition(donor.status, DonorStatuses.WITHDRAWN);
  } catch (error) {
    return asTransitionError(error) ?? { error: "Could not withdraw." as const };
  }

  const reasonText = reason || "Withdrawn by registrant";
  const event = await prisma.$transaction(async (tx) => {
    await tx.donorProfile.update({
      where: { id: donor.id },
      data: {
        status: DonorStatuses.WITHDRAWN,
        consentStatus: ConsentStatuses.WITHDRAWN,
        withdrawnAt: new Date(),
        withdrawnReason: reasonText,
      },
    });
    await tx.auditLog.create({
      data: {
        actorUserId: userId,
        action: "DONOR_INTENTION_WITHDRAWN",
        resource: "DonorProfile",
        resourceId: donor.id,
        status: "SUCCESS",
        metadata: JSON.stringify({
          previousStatus: donor.status,
          reason: reasonText,
        }),
      },
    });
    return tx.domainEvent.create({
      data: {
        type: DomainEventTypes.DONOR_INTENTION_WITHDRAWN,
        aggregate: "DonorProfile",
        aggregateId: donor.id,
        payloadJson: JSON.stringify(
          withdrawPayload({
            userId,
            registrationRef: donor.registrationRef,
            reason: reasonText,
            previousStatus: donor.status,
          }),
        ),
      },
    });
  });

  // Compensations may retry; they must not undo the withdraw above.
  await processDomainEvent(event.id);
  return { ok: true as const };
}
