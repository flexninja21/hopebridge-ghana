import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { prisma } from "@/lib/db";
import SettingsForm from "./settings-form";

export default async function AdminSettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const [config, regions, organs] = await Promise.all([
    prisma.systemConfig.findMany(),
    prisma.region.findMany({ orderBy: { name: "asc" } }),
    prisma.organType.findMany({ orderBy: { name: "asc" } }),
  ]);
  const map = Object.fromEntries(config.map((row) => [row.key, row.value]));

  return (
    <AppShell role="SYSTEM_ADMIN" name={session.fullName}>
      <PageIntro title="System configuration">
        Configure which donor and region rules matching uses before cases go to clinical review.
      </PageIntro>
      <SettingsForm
        values={{
          requireVerifiedDonor: map.requireVerifiedDonor !== "false",
          requireSameRegion: map.requireSameRegion !== "false",
          requireActivePreference: map.requireActivePreference !== "false",
          requireNotWithdrawn: map.requireNotWithdrawn !== "false",
        }}
      />
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-semibold">Regions</h2>
          <ul className="mt-3 space-y-1 text-sm text-[var(--ol-muted)]">
            {regions.map((region) => (
              <li key={region.id}>{region.name} ({region.capital})</li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Organ categories</h2>
          <ul className="mt-3 space-y-1 text-sm text-[var(--ol-muted)]">
            {organs.map((organ) => (
              <li key={organ.id}>{organ.name}</li>
            ))}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
