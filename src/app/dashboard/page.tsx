import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { StatusBadge } from "@/components/StatusBadge";
import { getDonorByUserId } from "@/server/donor.service";
import { prisma } from "@/lib/db";

export default async function DonorDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const donor = await getDonorByUserId(session.id);
  if (!donor) redirect("/register-donor");

  const notifications = await prisma.notification.findMany({
    where: { userId: session.id },
    orderBy: { createdAt: "desc" },
    take: 5,
  });

  return (
    <AppShell role="DONOR" name={session.fullName}>
      <PageIntro eyebrow="Donor workspace" title="Your donor intention">
        Track your registration, preferences and notifications in one place.
      </PageIntro>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm text-[var(--ol-muted)]">Registration</p>
          <p className="mt-2 text-xl font-semibold text-[var(--ol-clay)]">{donor.registrationRef}</p>
          <div className="mt-3"><StatusBadge status={donor.status} /></div>
        </div>
        <div className="card p-5">
          <p className="text-sm text-[var(--ol-muted)]">Consent</p>
          <div className="mt-3"><StatusBadge status={donor.consentStatus} /></div>
          <p className="mt-3 text-sm">Profile completeness {donor.profileCompleteness}%</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-[var(--ol-muted)]">Location</p>
          <p className="mt-2 font-semibold">{donor.city}, {donor.region.name}</p>
          <p className="mt-1 text-sm text-[var(--ol-muted)]">{donor.preferredLanguage}</p>
        </div>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-5">
          <h2 className="font-semibold">Stated donation preferences</h2>
          <ul className="mt-3 space-y-2 text-sm text-[var(--ol-muted)]">
            {donor.preferences.map((pref) => (
              <li key={pref.id}>{pref.organType.name}</li>
            ))}
          </ul>
        </div>
        <div className="card p-5">
          <h2 className="font-semibold">Recent notifications</h2>
          <ul className="mt-3 space-y-3 text-sm">
            {notifications.map((item) => (
              <li key={item.id}>
                <p className="font-medium">{item.title}</p>
                <p className="text-[var(--ol-muted)]">{item.body}</p>
              </li>
            ))}
            {notifications.length === 0 && <li className="text-[var(--ol-muted)]">No notifications yet.</li>}
          </ul>
        </div>
      </div>
    </AppShell>
  );
}
