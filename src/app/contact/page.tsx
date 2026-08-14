import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { PageIntro } from "@/components/PageIntro";
import { Photo } from "@/components/Photo";

export default function ContactPage() {
  return (
    <div>
      <PublicHeader />
      <div className="kente-bar" />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <PageIntro title="Call the Accra desk">
          One number covers donors, families and hospitals in all 16 regions. If
          you are in Tamale or Wa, use the same line.
        </PageIntro>
        <Photo
          src="/images/accra-square.jpg"
          alt="Black Star Square in Accra"
          caption="Ridge is a short drive from here."
          className="mb-6 min-h-56"
        />
        <div className="card space-y-3 p-6 text-[var(--ol-muted)]">
          <p>
            <strong className="text-[var(--ol-ink)]">Registry desk</strong>
            <br />
            Ridge, Accra
          </p>
          <p>Telephone: +233 30 274 0100</p>
          <p>Email: support@hopebridge.com.gh</p>
          <p>Monday to Friday, 8:00am–5:00pm</p>
          <p>
            If someone is dying today, go to the nearest hospital. We keep
            records. We are not an ambulance.
          </p>
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
