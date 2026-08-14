import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { PageIntro } from "@/components/PageIntro";
import { Photo } from "@/components/Photo";

const steps = [
  {
    title: "You register",
    body: "Name, region, next of kin, and which organs you mean. You get a reference like HB-D-00012. Hospitals use that number instead of putting your identity on a public page.",
  },
  {
    title: "Hopebridge checks the record",
    body: "Someone confirms the form is complete. “Verified donor” means the paperwork is in order. It is not a medical pass.",
  },
  {
    title: "A hospital opens a case",
    body: "Only a verified facility can do this — a teaching hospital in Accra or Kumasi, a regional hospital in Ho, and so on. The patient is listed as a code, not a newspaper name.",
  },
  {
    title: "The system makes a shortlist",
    body: "It looks at organ, region and whether you are still on the registry. Every result is labelled Potential Match — Requires Clinical Review. That label is the point.",
  },
  {
    title: "The hospital team reviews",
    body: "Staff can start review, ask for more, reject a name, or record what the team decided. Hopebridge never clicks “yes” for them.",
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      <PublicHeader />
      <div className="kente-bar" />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <Photo
          src="/images/ghana-market.jpg"
          alt="People buying and selling in a Ghanaian market"
          caption="The registry is for these streets — not a brochure."
          className="mb-10 min-h-64 md:min-h-80"
        />
        <PageIntro title="How it works">
          You write the intention. The hospital runs the case. Doctors finish it
          in the theatre, not in this app.
        </PageIntro>
        <ol className="mt-8 space-y-4">
          {steps.map((step, index) => (
            <li key={step.title} className="card flex gap-4 p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--ol-clay)] font-semibold text-white">
                {index + 1}
              </span>
              <div>
                <h2 className="text-lg font-semibold">{step.title}</h2>
                <p className="mt-2 text-[var(--ol-muted)]">{step.body}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
      <PublicFooter />
    </div>
  );
}
