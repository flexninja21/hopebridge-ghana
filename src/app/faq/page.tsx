import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { PageIntro } from "@/components/PageIntro";

const faqs = [
  {
    q: "If I register, will I definitely donate?",
    a: "No. You are recording a wish. Whether donation happens still depends on the doctors, the moment, and what your family says at the hospital.",
  },
  {
    q: "Does the software decide who gets an organ?",
    a: "No. It only shortlists people who might fit. A clinician has to look at every name.",
  },
  {
    q: "Will my name show on the internet?",
    a: "No. Public pages do not list donors or patients. Hospital staff see a reference number, a region and an age band.",
  },
  {
    q: "Can someone sell an organ here?",
    a: "No. There is no price, no wallet, no marketplace. If someone asks you to pay or be paid, that is not Hopebridge.",
  },
  {
    q: "Who runs this?",
    a: "Hopebridge Ghana keeps the registry. Transplant decisions stay with the hospital team.",
  },
  {
    q: "What phone number should I use?",
    a: "Ghana numbers, +233 and nine digits. Example: +233241234567.",
  },
];

export default function FaqPage() {
  return (
    <div>
      <PublicHeader />
      <div className="kente-bar" />
      <div className="mx-auto max-w-3xl px-4 py-12">
        <PageIntro title="Questions people actually ask" />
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
