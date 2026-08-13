import { redirect } from "next/navigation";
import Link from "next/link";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { StatusBadge } from "@/components/StatusBadge";
import { prisma } from "@/lib/db";

export default async function HospitalMatchesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const staff = await prisma.healthcareStaff.findUnique({
    where: { userId: session.id },
  });
  if (!staff) redirect("/login");

  const matches = await prisma.potentialMatch.findMany({
    where: { case: { organisationId: staff.organisationId } },
    include: {
      organType: true,
      region: true,
      case: { select: { caseRef: true, recipientRef: true } },
      donor: { select: { registrationRef: true, status: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AppShell role={session.role} name={session.fullName}>
      <PageIntro title="Potential matches">
        Every row is a preliminary administrative filter result. Clinical review is required.
      </PageIntro>
      <div className="overflow-x-auto card">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-[var(--ol-line)] text-[var(--ol-muted)]">
            <tr>
              <th className="p-4">Match</th>
              <th className="p-4">Organ</th>
              <th className="p-4">Donor ref</th>
              <th className="p-4">Case / recipient</th>
              <th className="p-4">Region</th>
              <th className="p-4">Status</th>
            </tr>
          </thead>
          <tbody>
            {matches.map((match) => (
              <tr key={match.id} className="border-t border-[var(--ol-line)]">
                <td className="p-4">
                  <Link className="font-semibold text-[var(--ol-primary)]" href={`/hospital/matches/${match.id}`}>
                    {match.matchRef}
                  </Link>
                </td>
                <td className="p-4">{match.organType.name}</td>
                <td className="p-4">{match.donor.registrationRef}</td>
                <td className="p-4">{match.case.caseRef} / {match.case.recipientRef}</td>
                <td className="p-4">{match.region.name}</td>
                <td className="p-4"><StatusBadge status={match.status} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
