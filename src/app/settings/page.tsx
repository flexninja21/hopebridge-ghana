import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { AppShell } from "@/components/AppShell";
import { PageIntro } from "@/components/PageIntro";
import WithdrawForm from "./withdraw-form";

export default async function SettingsPage() {
  const session = await getSession();
  if (!session) redirect("/login");

  return (
    <AppShell role="DONOR" name={session.fullName}>
      <PageIntro title="Privacy and settings">
        You can withdraw your donor intention at any time. Consent is recorded
        immediately; open potential matches are then superseded and staff are notified.
      </PageIntro>
      <div className="card p-6">
        <h2 className="font-semibold">Privacy</h2>
        <p className="mt-2 text-sm text-[var(--ol-muted)]">
          Donor identity is not shown on public pages. Healthcare staff reviewing a
          potential match see a registration reference, region and age band — not a
          public profile.
        </p>
      </div>
      <div className="mt-4">
        <WithdrawForm />
      </div>
    </AppShell>
  );
}
