import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { getAdminStats } from "@/server/admin.service";

export default async function AdminPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const stats = await getAdminStats();
  const cards = [
    ["Donor registrations", stats.totalDonors],
    ["Verified donors", stats.verifiedDonors],
    ["Pending donor verification", stats.pendingDonors],
    ["Participating organisations", stats.organisations],
    ["Pending organisation verification", stats.pendingOrgs],
    ["Potential matches awaiting review", stats.matchesAwaiting],
    ["Active cases", stats.activeCases],
    ["Completed cases", stats.completedCases],
    ["Withdrawn registrations", stats.withdrawn],
  ] as const;
  const max = Math.max(...stats.donorsByRegion.map((row) => row.count), 1);

  return (
    <AppShell role="SYSTEM_ADMIN" name={session.fullName}>
      <PageIntro eyebrow="Administration" title="Registry overview">
        Live counts across donor registrations, organisations and cases.
      </PageIntro>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map(([label, value]) => (
          <div key={label} className="card p-5">
            <p className="text-sm text-[var(--ol-muted)]">{label}</p>
            <p className="mt-2 display text-4xl text-[var(--ol-clay)]">{value}</p>
          </div>
        ))}
      </div>
      <div className="card mt-6 p-6">
        <h2 className="font-semibold">Donor registrations by region</h2>
        <div className="mt-4 space-y-3">
          {stats.donorsByRegion.map((row) => (
            <div key={row.region}>
              <div className="mb-1 flex justify-between text-sm">
                <span>{row.region}</span>
                <span>{row.count}</span>
              </div>
              <div className="h-2 rounded-full bg-[var(--ol-line)]">
                <div
                  className="h-2 rounded-full bg-[var(--ol-clay)]"
                  style={{ width: `${(row.count / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
