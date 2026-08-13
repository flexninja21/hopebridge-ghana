import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { PageIntro } from "@/components/PageIntro";

export default function AboutPage() {
  return (
    <div>
      <PublicHeader />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <PageIntro eyebrow="Awareness" title="About organ donation">
          Organ donation is an altruistic act. Hopebridge Ghana helps people record
          an intention and helps hospitals coordinate cases securely.
        </PageIntro>
        <div className="prose mt-8 max-w-none space-y-5 text-[var(--ol-muted)]">
          <p>
            Hopebridge Ghana is the national donor-intention registry and hospital
            coordination platform. It is designed to operate in line with applicable
            Ghanaian laws, regulations and clinical protocols for organ and tissue
            donation.
          </p>
          <p>
            Clinical eligibility, consent confirmation and transplant allocation remain
            with authorised healthcare professionals. The platform never sells, prices
            or brokers organs.
          </p>
          <h2 className="display text-2xl text-[var(--ol-ink)]">What this platform does</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Help people learn and record a donor intention.</li>
            <li>Let verified healthcare organisations coordinate transplant cases.</li>
            <li>Identify potential matches for authorised clinical review.</li>
            <li>Keep an audit trail of important actions.</li>
          </ul>
          <h2 className="display text-2xl text-[var(--ol-ink)]">What this platform does not do</h2>
          <ul className="list-disc space-y-2 pl-5">
            <li>Automatically allocate organs or replace a clinical decision.</li>
            <li>Buy, sell, broker or financially reward organs.</li>
            <li>Publish donor or patient identities.</li>
            <li>Replace a conversation with family and qualified clinicians.</li>
          </ul>
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
