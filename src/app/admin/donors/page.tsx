import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { StatusBadge } from "@/components/StatusBadge";
import { prisma } from "@/lib/db";
import VerifyButtons from "./verify-buttons";

export default async function AdminDonorsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const donors = await prisma.donorProfile.findMany({
    include: {
      region: true,
      preferences: { include: { organType: true } },
      user: { select: { fullName: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AppShell role="SYSTEM_ADMIN" name={session.fullName}>
      <PageIntro title="Donor registrations">
        Verification is administrative. It does not confirm medical eligibility.
      </PageIntro>
      <div className="space-y-4">
        {donors.map((donor) => (
          <article key={donor.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-semibold">{donor.registrationRef}</p>
                <p className="text-sm text-[var(--ol-muted)]">
                  {donor.user.fullName} · {donor.city}, {donor.region.name}
                </p>
                <p className="mt-2 text-sm">
                  {donor.preferences.map((p) => p.organType.name).join(", ")}
                </p>
                <div className="mt-3"><StatusBadge status={donor.status} /></div>
              </div>
              {donor.status === "REGISTERED_AWAITING_VERIFICATION" && (
                <VerifyButtons id={donor.id} endpoint={`/api/admin/donors/${donor.id}/verify`} />
              )}
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
