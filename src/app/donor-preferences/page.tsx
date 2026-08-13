import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { getDonorByUserId } from "@/server/donor.service";
import { prisma } from "@/lib/db";
import PreferencesForm from "./preferences-form";

export default async function PreferencesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const donor = await getDonorByUserId(session.id);
  if (!donor) redirect("/register-donor");
  const [regions, organs] = await Promise.all([
    prisma.region.findMany({ orderBy: { name: "asc" } }),
    prisma.organType.findMany({ where: { active: true } }),
  ]);

  return (
    <AppShell role="DONOR" name={session.fullName}>
      <PageIntro title="Donor preferences">
        Updating preferences changes which organs you would like to be considered
        for, your region and your preferred language.
      </PageIntro>
      <PreferencesForm
        withdrawn={donor.status === "WITHDRAWN"}
        regions={regions.map((r) => ({ id: r.id, name: r.name }))}
        organs={organs.map((o) => ({ code: o.code, name: o.name }))}
        current={{
          regionId: donor.regionId,
          city: donor.city,
          preferredLanguage: donor.preferredLanguage,
          organCodes: donor.preferences.map((p) => p.organType.code),
        }}
      />
    </AppShell>
  );
}
