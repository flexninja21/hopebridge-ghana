import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { PageIntro } from "@/components/PageIntro";

const faqs = [
  {
    q: "If I register, will I definitely donate?",
    a: "Registration records an intention. Actual donation depends on medical suitability, consent, next-of-kin discussions where appropriate, and applicable clinical protocols.",
  },
  {
    q: "Does the software decide who receives an organ?",
    a: "No. Matching in Hopebridge Ghana is a preliminary filter. Every result is queued for clinical review by authorised healthcare staff.",
  },
  {
    q: "Will my name appear publicly?",
    a: "No. Donor and recipient identities are not shown on public pages. Healthcare staff see registration and case references, not a public profile.",
  },
  {
    q: "Can someone sell an organ here?",
    a: "No. The platform is for altruistic donation only. There is no marketplace, pricing or payment for organs.",
  },
  {
    q: "Who operates Hopebridge Ghana?",
    a: "Hopebridge Ghana is the national donor-intention and hospital coordination platform. It operates in line with applicable Ghanaian laws, regulations and clinical protocols. Transplant decisions remain with authorised clinical teams.",
  },
  {
    q: "What phone format should I use?",
    a: "Use the Ghana format +233 followed by 9 digits, for example +233241234567.",
  },
];

export default function FaqPage() {
  return (
    <div>
      <PublicHeader />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <PageIntro eyebrow="Help" title="Frequently asked questions" />
        <div className="space-y-4">
          {faqs.map((item) => (
            <details key={item.q} className="card p-5">
              <summary className="cursor-pointer font-semibold">{item.q}</summary>
              <p className="mt-3 text-[var(--ol-muted)]">{item.a}</p>
            </details>
          ))}
        </div>
      </div>
      <PublicFooter />
    </div>
  );
}
