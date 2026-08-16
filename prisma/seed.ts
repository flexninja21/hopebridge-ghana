import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { GHANA_CITIES_BY_REGION, GHANA_REGIONS, ORGAN_TYPES, CONSENT_STATEMENTS } from "../src/lib/ghana";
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

  const staffKumasiUser = await prisma.user.create({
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
    include: { healthcareStaff: true },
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

  const extraDonors: Array<{
    name: string;
    relationship: string;
    region: string;
    city: string;
    language: string;
    organs: string[];
    status?: string;
  }> = [
    { name: "Efua Lamptey", relationship: "Sister", region: "Greater Accra", city: "Tema", language: "Ga", organs: ["KIDNEY", "TISSUE"] },
    { name: "Nii Armah Quaye", relationship: "Brother", region: "Greater Accra", city: "Teshie", language: "Ga", organs: ["KIDNEY", "LIVER", "HEART"] },
    { name: "Akua Serwaa", relationship: "Mother", region: "Greater Accra", city: "Madina", language: "Twi", organs: ["TISSUE"] },
    { name: "Yaw Poku", relationship: "Father", region: "Ashanti", city: "Obuasi", language: "Twi", organs: ["LIVER", "LUNGS"] },
    { name: "Adwoa Baah", relationship: "Spouse", region: "Ashanti", city: "Ejisu", language: "Twi", organs: ["KIDNEY", "TISSUE"] },
    { name: "Kofi Tetteh", relationship: "Brother", region: "Ashanti", city: "Konongo", language: "Twi", organs: ["TISSUE"] },
    { name: "Esi Sarpong", relationship: "Sister", region: "Ashanti", city: "Kumasi", language: "Twi", organs: ["TISSUE"] },
    { name: "Kwabena Addo", relationship: "Uncle", region: "Central", city: "Winneba", language: "Fante", organs: ["KIDNEY"] },
    { name: "Afia Nyame", relationship: "Aunt", region: "Northern", city: "Yendi", language: "Dagbani", organs: ["KIDNEY"] },
    { name: "Kweku Ibrahim", relationship: "Brother", region: "Eastern", city: "Koforidua", language: "Twi", organs: ["KIDNEY", "LIVER"] },
    { name: "Maame Alhassan", relationship: "Mother", region: "Eastern", city: "Nkawkaw", language: "Twi", organs: ["TISSUE"], status: DonorStatuses.REGISTERED_AWAITING_VERIFICATION },
    { name: "Kwesi Dapaah", relationship: "Father", region: "Volta", city: "Ho", language: "Ewe", organs: ["KIDNEY"] },
    { name: "Akosua Kumi", relationship: "Sister", region: "Western", city: "Takoradi", language: "Fante", organs: ["KIDNEY", "TISSUE"] },
    { name: "Kojo Asare", relationship: "Spouse", region: "Western", city: "Sekondi", language: "Fante", organs: ["HEART"] },
    { name: "Abena Owusu", relationship: "Daughter", region: "Western North", city: "Sefwi Wiawso", language: "Twi", organs: ["KIDNEY"] },
    { name: "Mensah Osei", relationship: "Son", region: "Ahafo", city: "Goaso", language: "Twi", organs: ["KIDNEY"] },
    { name: "Ama Tagoe", relationship: "Sister", region: "Bono", city: "Sunyani", language: "Twi", organs: ["LIVER"] },
    { name: "Yaw Bediako", relationship: "Brother", region: "Bono East", city: "Techiman", language: "Twi", organs: ["KIDNEY", "PANCREAS"] },
    { name: "Adjoa Fosu", relationship: "Mother", region: "North East", city: "Walewale", language: "English", organs: ["KIDNEY"] },
    { name: "Kofi Blay", relationship: "Father", region: "Oti", city: "Dambai", language: "Ewe", organs: ["TISSUE"] },
    { name: "Esi Cudjoe", relationship: "Spouse", region: "Savannah", city: "Damongo", language: "English", organs: ["KIDNEY"] },
    { name: "Akua Darkwah", relationship: "Sister", region: "Upper East", city: "Bolgatanga", language: "English", organs: ["KIDNEY"] },
    { name: "Nana Adjei", relationship: "Uncle", region: "Upper West", city: "Wa", language: "English", organs: ["KIDNEY", "TISSUE"] },
  ];

  for (const [index, donor] of extraDonors.entries()) {
    const n = index + 1;
    const cities = GHANA_CITIES_BY_REGION[donor.region];
    await createDonor({
      email: `donor.${String(n).padStart(2, "0")}@hopebridge.demo`,
      phone: `+233245${String(n).padStart(6, "0")}`,
      name: donor.name,
      dob: `${1978 + (n % 20)}-${String((n % 12) + 1).padStart(2, "0")}-12`,
      region: donor.region,
      city: cities.includes(donor.city) ? donor.city : cities[0],
      language: donor.language,
      organs: donor.organs,
      status: donor.status ?? DonorStatuses.VERIFIED_DONOR,
      kin: {
        name: `${donor.relationship} of ${donor.name.split(" ")[0]}`,
        relationship: donor.relationship,
        phone: `+233246${String(n).padStart(6, "0")}`,
      },
      ref: `HB-D-${String(n + 4).padStart(5, "0")}`,
    });
  }

  const donors = await prisma.donorProfile.findMany({
    include: { preferences: { include: { organType: true } } },
  });

  async function seedCase(opts: {
    orgId: string;
    staffId: string;
    organCode: string;
    region: string;
    city: string;
    urgency: "ROUTINE" | "TIME_SENSITIVE";
    notes: string;
  }) {
    const caseCount = await prisma.donationCase.count();
    const donationCase = await prisma.donationCase.create({
      data: {
        caseRef: `HB-C-${String(caseCount + 1).padStart(5, "0")}`,
        organisationId: opts.orgId,
        createdByStaffId: opts.staffId,
        organTypeId: organByCode[opts.organCode].id,
        regionId: regionByName[opts.region].id,
        city: opts.city,
        recipientRef: `HB-R-${String(caseCount + 1).padStart(5, "0")}`,
        status: CaseStatuses.ACTIVE,
        urgencyLabel: opts.urgency,
        administrativeNotes: opts.notes,
      },
    });

    for (const donor of donors) {
      const result = evaluatePreliminaryMatch(
        {
          donorId: donor.id,
          status: donor.status,
          regionId: donor.regionId,
          intendedOrganCodes: donor.preferences.map((pref) => pref.organType.code),
          withdrawn: false,
        },
        { organCode: opts.organCode, regionId: donationCase.regionId },
      );
      if (!result.eligible) continue;
      const matchCount = await prisma.potentialMatch.count();
      await prisma.potentialMatch.create({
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
    }

    return donationCase;
  }

  const casesToSeed: Array<{
    orgId: string;
    staffId: string;
    organCode: string;
    region: string;
    city: string;
    urgency: "ROUTINE" | "TIME_SENSITIVE";
    notes: string;
  }> = [
    {
      orgId: harbourview.id,
      staffId: staffAccraUser.healthcareStaff!.id,
      organCode: "KIDNEY",
      region: "Greater Accra",
      city: "Accra",
      urgency: "TIME_SENSITIVE",
      notes: "Adult recipient referred from the renal clinic. Blood group and HLA work still with the clinical team.",
    },
    {
      orgId: harbourview.id,
      staffId: staffAccraUser.healthcareStaff!.id,
      organCode: "LIVER",
      region: "Greater Accra",
      city: "Tema",
      urgency: "ROUTINE",
      notes: "Recipient already known to the hepatology unit. Administrative match only.",
    },
    {
      orgId: harbourview.id,
      staffId: staffAccraUser.healthcareStaff!.id,
      organCode: "HEART",
      region: "Greater Accra",
      city: "Accra",
      urgency: "TIME_SENSITIVE",
      notes: "Cardiology asked the registry to list verified donors in Greater Accra who included heart.",
    },
    {
      orgId: harbourview.id,
      staffId: staffAccraUser.healthcareStaff!.id,
      organCode: "TISSUE",
      region: "Greater Accra",
      city: "Madina",
      urgency: "ROUTINE",
      notes: "Tissue request from the burns and reconstruction service.",
    },
    {
      orgId: ridgeview.id,
      staffId: staffKumasiUser.healthcareStaff!.id,
      organCode: "KIDNEY",
      region: "Ashanti",
      city: "Kumasi",
      urgency: "ROUTINE",
      notes: "Recipient lives in Kumasi and is already under follow-up at Ridgeview.",
    },
    {
      orgId: ridgeview.id,
      staffId: staffKumasiUser.healthcareStaff!.id,
      organCode: "LIVER",
      region: "Ashanti",
      city: "Obuasi",
      urgency: "ROUTINE",
      notes: "Recipient referred from Obuasi. Hepatology notes are attached on the paper file.",
    },
    {
      orgId: ridgeview.id,
      staffId: staffKumasiUser.healthcareStaff!.id,
      organCode: "LUNGS",
      region: "Ashanti",
      city: "Kumasi",
      urgency: "TIME_SENSITIVE",
      notes: "Pulmonary team asked the registry for verified donors in Ashanti who included lungs.",
    },
    {
      orgId: ridgeview.id,
      staffId: staffKumasiUser.healthcareStaff!.id,
      organCode: "TISSUE",
      region: "Ashanti",
      city: "Ejisu",
      urgency: "ROUTINE",
      notes: "Tissue request for a reconstruction case. Clinical ranking is still outstanding.",
    },
  ];

  for (const item of casesToSeed) {
    await seedCase(item);
  }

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
