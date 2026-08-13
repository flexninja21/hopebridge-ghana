-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "email" TEXT NOT NULL,
    "phone" TEXT,
    "passwordHash" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "lastLoginAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Region" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "name" TEXT NOT NULL,
    "capital" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "OrganType" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "active" BOOLEAN NOT NULL DEFAULT true
);

-- CreateTable
CREATE TABLE "DonorProfile" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "registrationRef" TEXT NOT NULL,
    "dateOfBirth" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "preferredLanguage" TEXT NOT NULL DEFAULT 'English',
    "status" TEXT NOT NULL DEFAULT 'REGISTERED_AWAITING_VERIFICATION',
    "consentStatus" TEXT NOT NULL DEFAULT 'GIVEN',
    "profileCompleteness" INTEGER NOT NULL DEFAULT 70,
    "bloodTypeSelfReported" TEXT,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "withdrawnAt" DATETIME,
    "withdrawnReason" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DonorProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "DonorProfile_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DonorPreference" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "donorProfileId" TEXT NOT NULL,
    "organTypeId" TEXT NOT NULL,
    "intended" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DonorPreference_donorProfileId_fkey" FOREIGN KEY ("donorProfileId") REFERENCES "DonorProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "DonorPreference_organTypeId_fkey" FOREIGN KEY ("organTypeId") REFERENCES "OrganType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "NextOfKin" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "donorProfileId" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    CONSTRAINT "NextOfKin_donorProfileId_fkey" FOREIGN KEY ("donorProfileId") REFERENCES "DonorProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ConsentRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "donorProfileId" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "statementsJson" TEXT NOT NULL,
    "acceptedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "ConsentRecord_donorProfileId_fkey" FOREIGN KEY ("donorProfileId") REFERENCES "DonorProfile" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HealthcareOrganisation" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "organisationRef" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "facilityType" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "officialContactName" TEXT NOT NULL,
    "telephone" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "authorisedRepName" TEXT NOT NULL,
    "authorisedRepRole" TEXT NOT NULL,
    "verificationStatus" TEXT NOT NULL DEFAULT 'PENDING_VERIFICATION',
    "verificationNotes" TEXT,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HealthcareOrganisation_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HealthcareStaff" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "organisationId" TEXT NOT NULL,
    "jobTitle" TEXT NOT NULL,
    CONSTRAINT "HealthcareStaff_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "HealthcareStaff_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "HealthcareOrganisation" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DonationCase" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "caseRef" TEXT NOT NULL,
    "organisationId" TEXT NOT NULL,
    "createdByStaffId" TEXT NOT NULL,
    "organTypeId" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "city" TEXT,
    "recipientRef" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "urgencyLabel" TEXT NOT NULL DEFAULT 'ROUTINE',
    "administrativeNotes" TEXT,
    "isDemo" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DonationCase_organisationId_fkey" FOREIGN KEY ("organisationId") REFERENCES "HealthcareOrganisation" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DonationCase_createdByStaffId_fkey" FOREIGN KEY ("createdByStaffId") REFERENCES "HealthcareStaff" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DonationCase_organTypeId_fkey" FOREIGN KEY ("organTypeId") REFERENCES "OrganType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "DonationCase_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PotentialMatch" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "matchRef" TEXT NOT NULL,
    "caseId" TEXT NOT NULL,
    "donorProfileId" TEXT NOT NULL,
    "organTypeId" TEXT NOT NULL,
    "regionId" TEXT NOT NULL,
    "matchFactorsJson" TEXT NOT NULL,
    "score" INTEGER NOT NULL DEFAULT 0,
    "status" TEXT NOT NULL DEFAULT 'POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED',
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PotentialMatch_caseId_fkey" FOREIGN KEY ("caseId") REFERENCES "DonationCase" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "PotentialMatch_donorProfileId_fkey" FOREIGN KEY ("donorProfileId") REFERENCES "DonorProfile" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PotentialMatch_organTypeId_fkey" FOREIGN KEY ("organTypeId") REFERENCES "OrganType" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PotentialMatch_regionId_fkey" FOREIGN KEY ("regionId") REFERENCES "Region" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "MatchReview" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "matchId" TEXT NOT NULL,
    "reviewerUserId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "MatchReview_matchId_fkey" FOREIGN KEY ("matchId") REFERENCES "PotentialMatch" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "MatchReview_reviewerUserId_fkey" FOREIGN KEY ("reviewerUserId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "readAt" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "actorUserId" TEXT,
    "action" TEXT NOT NULL,
    "resource" TEXT NOT NULL,
    "resourceId" TEXT,
    "status" TEXT NOT NULL,
    "metadata" TEXT,
    "ipAddress" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_actorUserId_fkey" FOREIGN KEY ("actorUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "VerificationRecord" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "reviewerUserId" TEXT NOT NULL,
    "decision" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VerificationRecord_reviewerUserId_fkey" FOREIGN KEY ("reviewerUserId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "SystemConfig" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_phone_key" ON "User"("phone");

-- CreateIndex
CREATE INDEX "User_role_status_idx" ON "User"("role", "status");

-- CreateIndex
CREATE UNIQUE INDEX "Region_name_key" ON "Region"("name");

-- CreateIndex
CREATE UNIQUE INDEX "OrganType_code_key" ON "OrganType"("code");

-- CreateIndex
CREATE UNIQUE INDEX "DonorProfile_userId_key" ON "DonorProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "DonorProfile_registrationRef_key" ON "DonorProfile"("registrationRef");

-- CreateIndex
CREATE INDEX "DonorProfile_status_regionId_idx" ON "DonorProfile"("status", "regionId");

-- CreateIndex
CREATE INDEX "DonorProfile_registrationRef_idx" ON "DonorProfile"("registrationRef");

-- CreateIndex
CREATE UNIQUE INDEX "DonorPreference_donorProfileId_organTypeId_key" ON "DonorPreference"("donorProfileId", "organTypeId");

-- CreateIndex
CREATE UNIQUE INDEX "NextOfKin_donorProfileId_key" ON "NextOfKin"("donorProfileId");

-- CreateIndex
CREATE UNIQUE INDEX "HealthcareOrganisation_organisationRef_key" ON "HealthcareOrganisation"("organisationRef");

-- CreateIndex
CREATE INDEX "HealthcareOrganisation_verificationStatus_regionId_idx" ON "HealthcareOrganisation"("verificationStatus", "regionId");

-- CreateIndex
CREATE UNIQUE INDEX "HealthcareStaff_userId_key" ON "HealthcareStaff"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "DonationCase_caseRef_key" ON "DonationCase"("caseRef");

-- CreateIndex
CREATE INDEX "DonationCase_status_organTypeId_regionId_idx" ON "DonationCase"("status", "organTypeId", "regionId");

-- CreateIndex
CREATE UNIQUE INDEX "PotentialMatch_matchRef_key" ON "PotentialMatch"("matchRef");

-- CreateIndex
CREATE INDEX "PotentialMatch_status_idx" ON "PotentialMatch"("status");

-- CreateIndex
CREATE UNIQUE INDEX "PotentialMatch_caseId_donorProfileId_key" ON "PotentialMatch"("caseId", "donorProfileId");

-- CreateIndex
CREATE INDEX "Notification_userId_readAt_idx" ON "Notification"("userId", "readAt");

-- CreateIndex
CREATE INDEX "AuditLog_createdAt_idx" ON "AuditLog"("createdAt");

-- CreateIndex
CREATE INDEX "AuditLog_resource_resourceId_idx" ON "AuditLog"("resource", "resourceId");

-- CreateIndex
CREATE INDEX "VerificationRecord_entityType_entityId_idx" ON "VerificationRecord"("entityType", "entityId");

-- CreateIndex
CREATE UNIQUE INDEX "SystemConfig_key_key" ON "SystemConfig"("key");

