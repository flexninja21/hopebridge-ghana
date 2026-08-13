import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { StatusBadge } from "@/components/StatusBadge";
import { prisma } from "@/lib/db";
import VerifyButtons from "../donors/verify-buttons";

export default async function AdminOrganisationsPage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const organisations = await prisma.healthcareOrganisation.findMany({
    include: { region: true },
    orderBy: { createdAt: "desc" },
  });

  return (
    <AppShell role="SYSTEM_ADMIN" name={session.fullName}>
      <PageIntro title="Healthcare organisations" />
      <div className="space-y-4">
        {organisations.map((org) => (
          <article key={org.id} className="card p-5">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <p className="font-semibold">{org.name}</p>
                <p className="text-sm text-[var(--ol-muted)]">
                  {org.organisationRef} · {org.facilityType} · {org.city}, {org.region.name}
                </p>
                <div className="mt-3"><StatusBadge status={org.verificationStatus} /></div>
              </div>
              {org.verificationStatus === "PENDING_VERIFICATION" && (
                <VerifyButtons
                  id={org.id}
                  endpoint={`/api/admin/organisations/${org.id}/verify`}
                />
              )}
            </div>
          </article>
        ))}
      </div>
    </AppShell>
  );
}
