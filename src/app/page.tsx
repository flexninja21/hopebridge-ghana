import Link from "next/link";
import Image from "next/image";
import { PublicFooter, PublicHeader } from "@/components/PublicChrome";
import { Photo } from "@/components/Photo";

const cities = [
  "Accra",
  "Kumasi",
  "Tamale",
  "Takoradi",
  "Cape Coast",
  "Ho",
  "Sunyani",
  "Koforidua",
];

export default function HomePage() {
  return (
    <div>
      <PublicHeader />
      <div className="kente-bar" />
      <section className="relative overflow-hidden text-white">
        <Image
          src="/images/accra-street.jpg"
          alt="A busy Accra street with taxis, umbrellas and people selling"
          fill
          priority
          className="object-cover"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,63,54,0.92)_0%,rgba(8,63,54,0.72)_48%,rgba(196,75,26,0.35)_100%)]" />
        <div className="relative mx-auto grid max-w-6xl gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div>
            <p className="text-sm text-[var(--ol-gold)]">From Accra to Tamale — all 16 regions</p>
            <h1 className="display mt-4 text-4xl leading-tight md:text-5xl">
              Tell your family you want to donate. Then write it down here.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-white/85">
              Hopebridge is the book Ghanaians use to record a donor intention.
              Teaching hospitals look here when they have a case. A doctor still
              decides — not this website.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/register-donor" className="btn-clay">
                Record my intention
              </Link>
              <Link href="/hospital/register" className="btn-secondary border-white/25 bg-white/10 text-white">
                I work at a hospital
              </Link>
            </div>
          </div>
          <div className="card p-6 text-[var(--ol-ink)]">
            <p className="text-sm font-semibold text-[var(--ol-clay)]">What actually happens</p>
            <ol className="mt-4 space-y-4 text-sm">
              {[
                "You register, name a next of kin, and say which organs you mean.",
                "Someone at Hopebridge checks the record is complete.",
                "A verified hospital — say Korle Bu or Komfo Anokye — opens a case.",
                "The system lists people who might fit. That list is not an approval.",
                "Doctors at the hospital take it from there.",
              ].map((step, index) => (
                <li key={step} className="flex gap-3">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[var(--ol-clay)] text-xs font-bold text-white">
                    {index + 1}
                  </span>
                  <span className="text-[var(--ol-muted)]">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-[var(--ol-clay)] py-3 text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap gap-x-6 gap-y-2 px-4 text-sm">
          {cities.map((city) => (
            <span key={city}>{city}</span>
          ))}
          <span>and the rest of Ghana</span>
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 md:grid-cols-2">
        <Photo
          src="/images/accra-seller.jpg"
          alt="A woman in Accra selling groundnuts from a tray on her head"
          caption="Accra — the conversation usually starts at home, then on the street."
          className="min-h-[22rem]"
        />
        <div>
          <h2 className="display text-3xl">Talk at home first</h2>
          <p className="mt-4 text-[var(--ol-muted)]">
            In Ghana the family often has the last word, even if you already said
            yes. Tell your mother. Tell your husband. Sit with them in Kaneshie or
            on a call to Wa. Then record it here so the hospital is not starting
            from a blank page.
          </p>
          <Link href="/about-organ-donation" className="mt-5 inline-block text-sm font-semibold text-[var(--ol-clay)]">
            What donation means here
          </Link>
        </div>
      </section>

      <section className="bg-[var(--ol-sand)] py-16">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 md:grid-cols-2">
          <div className="md:order-2">
            <Photo
              src="/images/ghana-market.jpg"
              alt="A Ghanaian market with bead sellers, umbrellas and mobile-money signs"
              caption="Market day — hospitals serve these same streets."
              className="min-h-[22rem]"
            />
          </div>
          <div>
            <h2 className="display text-3xl">Hospitals see a number, not your face</h2>
            <p className="mt-4 text-[var(--ol-muted)]">
              Staff reviewing a case see a reference like HB-D-00012, your region,
              and an age band. Your name does not go on a public page. Nobody is
              shopping for organs on this site.
            </p>
            <Link href="/hospital/register" className="mt-5 inline-block text-sm font-semibold text-[var(--ol-clay)]">
              Register a hospital
            </Link>
          </div>
        </div>
      </section>

      <section className="relative min-h-[22rem] overflow-hidden text-white">
        <Image
          src="/images/accra-square.jpg"
          alt="Black Star Square in Accra, inscribed Freedom and Justice"
          fill
          className="object-cover object-center"
          sizes="100vw"
        />
        <div className="absolute inset-0 bg-[var(--ol-primary-dark)]/75" />
        <div className="relative mx-auto max-w-6xl px-4 py-16">
          <h2 className="display text-3xl">Why write it down</h2>
          <p className="mt-4 max-w-2xl text-lg text-white/90">
            People wait for kidneys in Accra while a family in Kumasi argues at
            the bedside because nobody ever said it out loud. A recorded
            intention does not skip the doctors. It just means your wish is on
            paper when it matters.
          </p>
        </div>
      </section>
      <PublicFooter />
    </div>
  );
}
