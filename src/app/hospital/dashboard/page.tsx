import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { StatusBadge } from "@/components/StatusBadge";
import { prisma } from "@/lib/db";

export default async function HospitalDashboardPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const staff = await prisma.healthcareStaff.findUnique({
    where: { userId: session.id },
    include: { organisation: { include: { region: true } } },
  });
  if (!staff) redirect("/login");

  const [cases, matches] = await Promise.all([
    prisma.donationCase.count({ where: { organisationId: staff.organisationId } }),
    prisma.potentialMatch.count({
      where: {
        case: { organisationId: staff.organisationId },
        status: "POTENTIAL_MATCH_CLINICAL_REVIEW_REQUIRED",
      },
    }),
  ]);

  return (
    <AppShell role={session.role} name={session.fullName}>
      <PageIntro eyebrow="Healthcare workspace" title={staff.organisation.name}>
        {staff.organisation.city}, {staff.organisation.region.name} · {staff.jobTitle}
      </PageIntro>
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <StatusBadge status={staff.organisation.verificationStatus} />
        <span className="text-sm text-[var(--ol-muted)]">{staff.organisation.organisationRef}</span>
      </div>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        <div className="card p-6">
          <p className="text-sm text-[var(--ol-muted)]">Active cases</p>
          <p className="mt-2 display text-4xl text-[var(--ol-clay)]">{cases}</p>
          <Link href="/hospital/cases" className="mt-4 inline-block text-sm font-semibold text-[var(--ol-clay)]">
            Manage cases
          </Link>
        </div>
        <div className="card p-6">
          <p className="text-sm text-[var(--ol-muted)]">Potential matches awaiting review</p>
          <p className="mt-2 display text-4xl text-[var(--ol-clay)]">{matches}</p>
          <Link href="/hospital/matches" className="mt-4 inline-block text-sm font-semibold text-[var(--ol-clay)]">
            Review matches
          </Link>
        </div>
      </div>
    </AppShell>
  );
}
