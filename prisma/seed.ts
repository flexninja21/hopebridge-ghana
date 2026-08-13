import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { GHANA_REGIONS, ORGAN_TYPES, CONSENT_STATEMENTS } from "../src/lib/ghana";
import {
  CaseStatuses,
  DonorStatuses,
  MatchStatuses,
  OrganisationStatuses,
  Roles,
  UserStatuses,
} from "../src/lib/status";
import { evaluatePreliminaryMatch } from "../src/lib/matching";

const INITIAL_PASSWORD = "Hopebridge2026!";

export async function seedDatabase(prisma: PrismaClient) {
  await prisma.matchReview.deleteMany();
  await prisma.potentialMatch.deleteMany();
  await prisma.donationCase.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.verificationRecord.deleteMany();
  await prisma.consentRecord.deleteMany();
  await prisma.donorPreference.deleteMany();
  await prisma.nextOfKin.deleteMany();
  await prisma.healthcareStaff.deleteMany();
  await prisma.donorProfile.deleteMany();
  await prisma.healthcareOrganisation.deleteMany();
  await prisma.user.deleteMany();
  await prisma.organType.deleteMany();
  await prisma.region.deleteMany();
  await prisma.systemConfig.deleteMany();

  const regions = [];
  for (const region of GHANA_REGIONS) {
    regions.push(
      await prisma.region.create({
        data: { name: region.name, capital: region.capital },
      }),
    );
  }
  const regionByName = Object.fromEntries(regions.map((r) => [r.name, r]));

  const organs = [];
  for (const organ of ORGAN_TYPES) {
    organs.push(await prisma.organType.create({ data: { ...organ } }));
  }
  const organByCode = Object.fromEntries(organs.map((o) => [o.code, o]));

  await prisma.systemConfig.createMany({
    data: [
      { key: "requireVerifiedDonor", value: "true" },
      { key: "requireSameRegion", value: "true" },
      { key: "requireActivePreference", value: "true" },
      { key: "requireNotWithdrawn", value: "true" },
      { key: "matchingMode", value: "PRELIMINARY_ADMINISTRATIVE_FILTER" },
    ],
  });

  const passwordHash = await bcrypt.hash(INITIAL_PASSWORD, 12);

  const admin = await prisma.user.create({
    data: {
      email: "admin@hopebridge.demo",
      phone: "+233200000001",
      passwordHash,
      fullName: "Abena Darko",
      role: Roles.SYSTEM_ADMIN,
      status: UserStatuses.ACTIVE,
    },
  });

  const harbourview = await prisma.healthcareOrganisation.create({
    data: {
      organisationRef: "HB-H-00001",
      name: "Harbourview Teaching Hospital",
      facilityType: "Teaching hospital",
      regionId: regionByName["Greater Accra"].id,
      city: "Accra",
      address: "Independence Avenue, Accra",
      officialContactName: "Dr. Kofi Adjei",
      telephone: "+233302000001",
      email: "registry@harbourview.edu.gh",
      authorisedRepName: "Dr. Kofi Adjei",
      authorisedRepRole: "Director of Clinical Coordination",
      verificationStatus: OrganisationStatuses.VERIFIED,
    },
  });

  const ridgeview = await prisma.healthcareOrganisation.create({
    data: {
      organisationRef: "HB-H-00002",
      name: "Ridgeview Medical Centre",
      facilityType: "Specialist centre",
      regionId: regionByName.Ashanti.id,
      city: "Kumasi",
      address: "Lake Road, Kumasi",
      officialContactName: "Akosua Frimpong",
      telephone: "+233322000002",
      email: "coordination@ridgeview.edu.gh",
      authorisedRepName: "Akosua Frimpong",
      authorisedRepRole: "Hospital administrator",
      verificationStatus: OrganisationStatuses.VERIFIED,
    },
  });

  await prisma.healthcareOrganisation.create({
    data: {
      organisationRef: "HB-H-00003",
      name: "Northern Plains Referral Facility",
      facilityType: "Regional hospital",
      regionId: regionByName.Northern.id,
      city: "Tamale",
      address: "Hospital Road, Tamale",
      officialContactName: "Ibrahim Sulemana",
      telephone: "+233372000003",
      email: "admin@northernplains.edu.gh",
      authorisedRepName: "Ibrahim Sulemana",
      authorisedRepRole: "Facility lead",
      verificationStatus: OrganisationStatuses.PENDING_VERIFICATION,
    },
  });

  const staffAccraUser = await prisma.user.create({
    data: {
      email: "staff.accra@hopebridge.demo",
      phone: "+233241000011",
      passwordHash,
      fullName: "Nana Yaa Boateng",
      role: Roles.HEALTHCARE_STAFF,
      status: UserStatuses.ACTIVE,
      healthcareStaff: {
        create: {
          organisationId: harbourview.id,
          jobTitle: "Transplant coordination officer",
        },
      },
    },
    include: { healthcareStaff: true },
  });

  await prisma.user.create({
    data: {
      email: "staff.kumasi@hopebridge.demo",
      phone: "+233241000012",
      passwordHash,
      fullName: "Yaw Asante",
      role: Roles.HEALTHCARE_STAFF,
      status: UserStatuses.ACTIVE,
      healthcareStaff: {
        create: {
          organisationId: ridgeview.id,
          jobTitle: "Clinical administration officer",
        },
      },
    },
  });

  async function createDonor(opts: {
    email: string;
    phone: string;
    name: string;
    dob: string;
    region: string;
    city: string;
    language: string;
    organs: string[];
    status: string;
    kin: { name: string; relationship: string; phone: string };
    ref: string;
  }) {
    return prisma.user.create({
      data: {
        email: opts.email,
        phone: opts.phone,
        passwordHash,
        fullName: opts.name,
        role: Roles.DONOR,
        status: UserStatuses.ACTIVE,
        donorProfile: {
          create: {
            registrationRef: opts.ref,
            dateOfBirth: opts.dob,
            regionId: regionByName[opts.region].id,
            city: opts.city,
            preferredLanguage: opts.language,
            status: opts.status,
            consentStatus: "GIVEN",
            profileCompleteness: 90,
            nextOfKin: {
              create: {
                fullName: opts.kin.name,
                relationship: opts.kin.relationship,
                phone: opts.kin.phone,
              },
            },
            consents: {
              create: {
                version: "2026-01-hopebridge-ghana-v1",
                statementsJson: JSON.stringify(CONSENT_STATEMENTS),
              },
            },
            preferences: {
              create: opts.organs.map((code) => ({
                organTypeId: organByCode[code].id,
                intended: true,
              })),
            },
          },
        },
      },
      include: { donorProfile: { include: { preferences: { include: { organType: true } } } } },
    });
  }

  const ama = await createDonor({
    email: "ama.mensah@hopebridge.demo",
    phone: "+233241111111",
    name: "Ama Mensah",
    dob: "1992-04-12",
    region: "Greater Accra",
    city: "Accra",
    language: "Twi",
    organs: ["KIDNEY", "LIVER"],
    status: DonorStatuses.VERIFIED_DONOR,
    kin: { name: "Kwesi Mensah", relationship: "Spouse", phone: "+233241111110" },
    ref: "HB-D-00001",
  });

  await createDonor({
    email: "kwame.boateng@hopebridge.demo",
    phone: "+233241111112",
    name: "Kwame Boateng",
    dob: "1988-11-03",
    region: "Ashanti",
    city: "Kumasi",
    language: "Twi",
    organs: ["KIDNEY"],
    status: DonorStatuses.VERIFIED_DONOR,
    kin: { name: "Afia Boateng", relationship: "Sister", phone: "+233241111113" },
    ref: "HB-D-00002",
  });

  await createDonor({
    email: "fatima.abdulai@hopebridge.demo",
    phone: "+233241111114",
    name: "Fatima Abdulai",
    dob: "1995-07-21",
    region: "Northern",
    city: "Tamale",
    language: "Dagbani",
    organs: ["KIDNEY", "TISSUE"],
    status: DonorStatuses.REGISTERED_AWAITING_VERIFICATION,
    kin: { name: "Abdul Rashid", relationship: "Brother", phone: "+233241111115" },
    ref: "HB-D-00003",
  });

  await createDonor({
    email: "kojo.owusu@hopebridge.demo",
    phone: "+233241111116",
    name: "Kojo Owusu",
    dob: "1980-01-30",
    region: "Central",
    city: "Cape Coast",
    language: "Fante",
    organs: ["HEART", "TISSUE"],
    status: DonorStatuses.VERIFIED_DONOR,
    kin: { name: "Esi Owusu", relationship: "Daughter", phone: "+233241111117" },
    ref: "HB-D-00004",
  });

  const donationCase = await prisma.donationCase.create({
    data: {
      caseRef: "HB-C-00001",
      organisationId: harbourview.id,
      createdByStaffId: staffAccraUser.healthcareStaff!.id,
      organTypeId: organByCode.KIDNEY.id,
      regionId: regionByName["Greater Accra"].id,
      city: "Accra",
      recipientRef: "HB-R-00001",
      status: CaseStatuses.ACTIVE,
      urgencyLabel: "TIME_SENSITIVE",
      administrativeNotes:
        "Kidney case opened for a time-sensitive recipient in Greater Accra.",
    },
  });

  const amaDonor = ama.donorProfile!;
  const result = evaluatePreliminaryMatch(
    {
      donorId: amaDonor.id,
      status: amaDonor.status,
      regionId: amaDonor.regionId,
      intendedOrganCodes: amaDonor.preferences.map((p) => p.organType.code),
      withdrawn: false,
    },
    { organCode: "KIDNEY", regionId: amaDonor.regionId },
  );

  await prisma.potentialMatch.create({
    data: {
      matchRef: "HB-M-00001",
      caseId: donationCase.id,
      donorProfileId: amaDonor.id,
      organTypeId: organByCode.KIDNEY.id,
      regionId: amaDonor.regionId,
      matchFactorsJson: JSON.stringify(result.factors),
      score: result.score,
      status: MatchStatuses.POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED,
    },
  });

  await prisma.notification.createMany({
    data: [
      {
        userId: ama.id,
        type: "DONOR_VERIFICATION",
        title: "Donor registration verified",
        body: "Your registration HB-D-00001 has been verified on the Hopebridge Ghana registry.",
      },
      {
        userId: staffAccraUser.id,
        type: "POTENTIAL_MATCH_REVIEW",
        title: "Potential match requires clinical review",
        body: "HB-M-00001 is a potential match for HB-C-00001. Clinical review is required.",
      },
      {
        userId: admin.id,
        type: "ACCOUNT",
        title: "Registry ready",
        body: "Hopebridge Ghana is online. Regions, organisations and matching rules have been loaded.",
      },
    ],
  });

  await prisma.auditLog.create({
    data: {
      actorUserId: admin.id,
      action: "PLATFORM_INITIALISED",
      resource: "System",
      status: "SUCCESS",
      metadata: JSON.stringify({ note: "Initial registry data loaded" }),
    },
  });

  console.log("Seed complete. Initial account password: Hopebridge2026!");
}

async function main() {
  const prisma = new PrismaClient();
  try {
    await seedDatabase(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

if (process.argv[1]?.endsWith("seed.ts")) {
  main().catch((error) => {
    console.error(error);
    process.exit(1);
  });
}
