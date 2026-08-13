import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { PageIntro } from "@/components/PageIntro";

export default function ContactPage() {
  return (
    <div>
      <PublicHeader />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <PageIntro eyebrow="Support" title="Contact Hopebridge Ghana">
          Our registry team is available to help donors, families and healthcare
          organisations across all 16 regions.
        </PageIntro>
        <div className="card space-y-3 p-6 text-[var(--ol-muted)]">
          <p>
            <strong className="text-[var(--ol-ink)]">National registry office</strong>
            <br />
            Independence Avenue, Accra
          </p>
          <p>Telephone: +233 30 274 0100</p>
          <p>Email: support@hopebridge.com.gh</p>
          <p>Hours: Monday to Friday, 08:00–17:00 (Africa/Accra)</p>
          <p>
            For an urgent clinical need, contact your nearest teaching hospital or
            emergency facility. Hopebridge Ghana coordinates donor intentions and
            hospital cases; it does not replace emergency care.
          </p>
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
