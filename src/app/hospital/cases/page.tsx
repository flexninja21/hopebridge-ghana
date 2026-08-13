import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { StatusBadge } from "@/components/StatusBadge";
import { prisma } from "@/lib/db";
import NewCaseForm from "./new-case-form";

export default async function HospitalCasesPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const staff = await prisma.healthcareStaff.findUnique({
    where: { userId: session.id },
  });
  if (!staff) redirect("/login");

  const [cases, organs, regions] = await Promise.all([
    prisma.donationCase.findMany({
      where: { organisationId: staff.organisationId },
      include: { organType: true, region: true, matches: true },
      orderBy: { createdAt: "desc" },
    }),
    prisma.organType.findMany({ where: { active: true } }),
    prisma.region.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <AppShell role={session.role} name={session.fullName}>
      <PageIntro title="Cases">
        Create a case with the required organ and region. Recipients are referenced
        by an anonymous identifier to protect patient privacy.
      </PageIntro>
      <NewCaseForm
        organs={organs.map((o) => ({ id: o.id, name: o.name }))}
        regions={regions.map((r) => ({ id: r.id, name: r.name }))}
      />
      <div className="mt-6 overflow-x-auto card">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-[var(--ol-line)] text-[var(--ol-muted)]">
            <tr>
              <th className="p-4">Case</th>
              <th className="p-4">Recipient ref</th>
              <th className="p-4">Organ</th>
              <th className="p-4">Region</th>
              <th className="p-4">Status</th>
              <th className="p-4">Potential matches</th>
            </tr>
          </thead>
          <tbody>
            {cases.map((item) => (
              <tr key={item.id} className="border-t border-[var(--ol-line)]">
                <td className="p-4 font-medium">{item.caseRef}</td>
                <td className="p-4">{item.recipientRef}</td>
                <td className="p-4">{item.organType.name}</td>
                <td className="p-4">{item.region.name}</td>
                <td className="p-4"><StatusBadge status={item.status} /></td>
                <td className="p-4">{item.matches.length}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AppShell>
  );
}
