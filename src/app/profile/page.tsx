import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import { StatusBadge } from "@/components/StatusBadge";
import { getDonorByUserId } from "@/server/donor.service";

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login");
  const donor = await getDonorByUserId(session.id);
  if (!donor) redirect("/register-donor");

  return (
    <AppShell role="DONOR" name={session.fullName}>
      <PageIntro title="Profile" />
      <div className="card grid gap-4 p-6 md:grid-cols-2">
        <Info label="Name" value={donor.user.fullName} />
        <Info label="Email" value={donor.user.email} />
        <Info label="Phone" value={donor.user.phone ?? "Not given"} />
        <Info label="Reference" value={donor.registrationRef} />
        <div>
          <p className="text-sm text-[var(--ol-muted)]">Status</p>
          <div className="mt-1"><StatusBadge status={donor.status} /></div>
        </div>
        <Info label="Region / city" value={`${donor.region.name} / ${donor.city}`} />
        {donor.nextOfKin && (
          <Info
            label="Next of kin"
            value={`${donor.nextOfKin.fullName} (${donor.nextOfKin.relationship})`}
          />
        )}
      </div>
    </AppShell>
  );
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-sm text-[var(--ol-muted)]">{label}</p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
