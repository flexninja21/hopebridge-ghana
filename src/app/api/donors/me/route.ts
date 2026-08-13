import { NextRequest } from "next/server";
import { donorPreferenceUpdateSchema } from "@/lib/validations";
import { getDonorByUserId, updateDonorPreferences } from "@/server/donor.service";
import { jsonError, parseJson } from "@/lib/http";
import { apiRole } from "@/lib/api-guard";
import { Roles } from "@/lib/status";

export async function GET() {
  const auth = await apiRole([Roles.DONOR]);
  if (auth.error) return auth.error;
  const donor = await getDonorByUserId(auth.session.id);
  if (!donor) return jsonError("Donor profile not found.", 404);
  return Response.json({
    registrationRef: donor.registrationRef,
    status: donor.status,
    consentStatus: donor.consentStatus,
    region: donor.region.name,
    city: donor.city,
    preferredLanguage: donor.preferredLanguage,
    preferences: donor.preferences.map((pref) => pref.organType.name),
    profileCompleteness: donor.profileCompleteness,
  });
}

export async function PUT(request: NextRequest) {
  const auth = await apiRole([Roles.DONOR]);
  if (auth.error) return auth.error;
  const body = await parseJson<unknown>(request);
  const parsed = donorPreferenceUpdateSchema.safeParse(body);
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message ?? "Invalid data.");
  const result = await updateDonorPreferences(auth.session.id, parsed.data);
  if ("error" in result) return jsonError(result.error);
  return Response.json({ ok: true });
}
