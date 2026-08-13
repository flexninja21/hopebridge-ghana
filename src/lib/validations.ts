import { z } from "zod";
import { GHANA_PHONE_REGEX } from "./ghana";

export const ghanaPhone = z
  .string()
  .regex(GHANA_PHONE_REGEX, "Use Ghana format +233 followed by 9 digits.");

export const passwordSchema = z
  .string()
  .min(10, "Password must be at least 10 characters.")
  .regex(/[A-Z]/, "Include an uppercase letter.")
  .regex(/[a-z]/, "Include a lowercase letter.")
  .regex(/[0-9]/, "Include a number.");

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const donorRegisterSchema = z.object({
  fullName: z.string().trim().min(3).max(120),
  dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use YYYY-MM-DD."),
  phone: ghanaPhone,
  email: z.string().email(),
  regionId: z.string().min(1),
  city: z.string().trim().min(2),
  preferredLanguage: z.string().min(1),
  nextOfKinName: z.string().trim().min(3),
  nextOfKinRelationship: z.string().trim().min(2),
  nextOfKinPhone: ghanaPhone,
  nextOfKinEmail: z.string().email().optional().or(z.literal("")),
  organCodes: z.array(z.string()).min(1, "Select at least one organ or tissue."),
  consentAccepted: z.literal(true),
  password: passwordSchema,
});

export const donorPreferenceUpdateSchema = z.object({
  organCodes: z.array(z.string()).min(1),
  preferredLanguage: z.string().min(1),
  city: z.string().trim().min(2),
  regionId: z.string().min(1),
});

export const organisationRegisterSchema = z.object({
  name: z.string().trim().min(3).max(160),
  facilityType: z.string().min(2),
  regionId: z.string().min(1),
  city: z.string().trim().min(2),
  address: z.string().trim().min(8),
  officialContactName: z.string().trim().min(3),
  telephone: ghanaPhone,
  email: z.string().email(),
  authorisedRepName: z.string().trim().min(3),
  authorisedRepRole: z.string().trim().min(2),
  staffFullName: z.string().trim().min(3),
  staffJobTitle: z.string().trim().min(2),
  staffEmail: z.string().email(),
  staffPhone: ghanaPhone,
  password: passwordSchema,
});

export const caseCreateSchema = z.object({
  organTypeId: z.string().min(1),
  regionId: z.string().min(1),
  city: z.string().trim().optional(),
  urgencyLabel: z.enum(["ROUTINE", "TIME_SENSITIVE"]),
  administrativeNotes: z.string().max(500).optional(),
});

export const matchReviewSchema = z.object({
  action: z.enum([
    "START_CLINICAL_REVIEW",
    "REQUEST_ADDITIONAL_VERIFICATION",
    "REJECT_PRELIMINARY_MATCH",
    "MARK_FOR_FURTHER_REVIEW",
    "APPROVE_BY_HEALTHCARE_TEAM",
    "MARK_COMPLETED",
  ]),
  notes: z.string().max(500).optional(),
});

export const verificationSchema = z.object({
  decision: z.enum(["VERIFIED", "REJECTED"]),
  notes: z.string().max(400).optional(),
});
