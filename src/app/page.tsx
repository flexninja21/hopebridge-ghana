import Link from "next/link";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";

export default function HomePage() {
  return (
    <div>
      <PublicHeader />
      <section className="bg-[linear-gradient(180deg,#0a3f3b_0%,#0e5c56_58%,#124f4a_100%)] text-white">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--ol-gold)]">
              Ghana · National donor registry
            </p>
            <h1 className="display mt-4 text-4xl leading-tight md:text-6xl">
              One decision can give someone another chance at life.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/80">
              Hopebridge Ghana is the national platform for recording a donor intention,
              verifying healthcare organisations, and coordinating transplant cases
              with a complete audit trail. Clinical teams make the final decision.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register-donor" className="btn-primary bg-white text-[var(--ol-primary-dark)] hover:bg-emerald-50">
                Become a donor
              </Link>
              <Link href="/hospital/register" className="btn-secondary border-white/20 bg-white/10 text-white">
                For hospitals
              </Link>
            </div>
          </div>
          <div className="card p-6 text-[var(--ol-ink)]">
            <p className="text-sm font-semibold">How coordination works</p>
            <ol className="mt-4 space-y-4 text-sm">
              {[
                "A person registers a donor intention and next-of-kin contact.",
                "An administrator verifies the registration.",
                "A verified hospital creates a transplant case.",
                "The system identifies potential matches for clinical review.",
                "Authorised healthcare staff record the next clinical step.",
              ].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--ol-primary)] text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="text-[var(--ol-muted)]">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            {
              title: "Learn",
              body: "Clear information about organ donation in Ghana, so families can make an informed decision together.",
            },
            {
              title: "Register an intention",
              body: "Record which organs or tissues you would like to be considered for, and keep your next of kin informed.",
            },
            {
              title: "Coordinate with care",
              body: "Verified hospitals submit cases. Matching queues potential donors for authorised clinical review.",
            },
          ].map((item) => (
            <div key={item.title} className="card p-6">
              <h2 className="display text-2xl">{item.title}</h2>
              <p className="mt-3 text-[var(--ol-muted)]">{item.body}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white py-16">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="display text-3xl">Why organ donation matters</h2>
          <p className="mt-4 max-w-3xl text-[var(--ol-muted)]">
            For many families, a recorded intention and a conversation with next of kin
            are the first practical steps. Hopebridge Ghana coordinates donor
            registrations and hospital cases across all 16 regions, in line with
            applicable Ghanaian laws, regulations and clinical protocols.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-[var(--ol-line)] p-5">
              <h3 className="font-semibold">For the public</h3>
              <p className="mt-2 text-sm text-[var(--ol-muted)]">
                Understand what a donor intention means, protect your privacy, and keep
                your family informed.
              </p>
              <Link href="/about-organ-donation" className="mt-4 inline-block text-sm font-semibold text-[var(--ol-primary)]">
                Read about donation
              </Link>
            </div>
            <div className="rounded-2xl border border-[var(--ol-line)] p-5">
              <h3 className="font-semibold">For healthcare organisations</h3>
              <p className="mt-2 text-sm text-[var(--ol-muted)]">
                Register as a facility, complete administrator verification, then manage
                cases and potential matches without exposing public identities.
              </p>
              <Link href="/hospital/register" className="mt-4 inline-block text-sm font-semibold text-[var(--ol-primary)]">
                Register an organisation
              </Link>
            </div>
          </div>
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}
