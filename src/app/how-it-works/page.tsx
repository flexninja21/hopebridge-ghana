import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { PageIntro } from "@/components/PageIntro";

const steps = [
  {
    title: "Register a donor intention",
    body: "Share basic details, preferred organs or tissues, next-of-kin contact and consent. You receive a registration reference that hospitals can use without exposing your public identity.",
  },
  {
    title: "Administrator verification",
    body: "A system administrator reviews the registration. Verified Donor means the record is complete and accepted onto the registry.",
  },
  {
    title: "Verified hospitals create cases",
    body: "Only verified healthcare organisations can create transplant cases. Recipients are referenced by an anonymous case identifier.",
  },
  {
    title: "Matching",
    body: "The system filters using configurable criteria such as stated organ preference, verification status and region. Results are queued as Potential Match — Requires Clinical Review.",
  },
  {
    title: "Clinical review by authorised staff",
    body: "Healthcare staff start review, request more information, reject a match, or record a team decision. Hopebridge Ghana never auto-approves a transplant.",
  },
];

export default function HowItWorksPage() {
  return (
    <div>
      <PublicHeader />
      <div className="mx-auto max-w-6xl px-4 py-12">
        <PageIntro eyebrow="Process" title="How Hopebridge Ghana works">
          Donor registers, a healthcare case is created, potential matches are
          identified, authorised staff review, then clinical teams complete
          verification at the facility.
        </PageIntro>
        <ol className="mt-8 space-y-4">
          {steps.map((step, index) => (
            <li key={step.title} className="card flex gap-4 p-6">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--ol-primary)] font-semibold text-white">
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
