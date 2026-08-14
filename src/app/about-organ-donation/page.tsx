import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { PageIntro } from "@/components/PageIntro";
import { Photo } from "@/components/Photo";

export default function AboutPage() {
  return (
    <div>
      <PublicHeader />
      <div className="kente-bar" />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <Photo
          src="/images/accra-square.jpg"
          alt="Black Star Square in Accra, with Freedom and Justice on the arch"
          caption="Independence Square, Accra."
          className="mb-10 min-h-64"
        />
        <PageIntro title="About organ donation">
          In Ghana, donation is a gift. It is not a sale. Hopebridge is only the
          place you write the intention down.
        </PageIntro>
        <div className="mt-8 space-y-5 text-[var(--ol-muted)]">
          <p>
            Families often decide at the hospital, late, under pressure. If you
            have already told your people — and recorded it — that conversation
            is less of a fight.
          </p>
          <p>
            Hopebridge Ghana keeps the national donor-intention registry and
            helps verified hospitals coordinate cases. It is meant to work with
            Ghanaian law and with how teaching hospitals actually run. Doctors
            still confirm consent, eligibility and who receives an organ. We do
            not sell, price or broker body parts.
          </p>
          <h2 className="display text-2xl text-[var(--ol-ink)]">What you can do here</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Read, then record which organs you are willing to give.</li>
            <li>Name a next of kin so the hospital has someone to call.</li>
            <li>Let a verified hospital open a case and review possible matches.</li>
            <li>Withdraw later, if you change your mind.</li>
          </ul>
          <h2 className="display text-2xl text-[var(--ol-ink)]">What this site will not do</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Pick a recipient for the surgeon.</li>
            <li>Pay anyone, or let anyone pay, for an organ.</li>
            <li>Put your name on a public list.</li>
            <li>Stand in for a talk with your family or your doctor.</li>
          </ul>
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
