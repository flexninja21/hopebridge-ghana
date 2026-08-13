"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CONSENT_STATEMENTS, GHANA_CITIES_BY_REGION, LANGUAGES } from "@/lib/ghana";

type Lookup = {
  regions: { id: string; name: string }[];
  organs: { id: string; code: string; name: string; description: string }[];
};

export default function RegisterDonorForm() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [lookups, setLookups] = useState<Lookup | null>(null);
  const [error, setError] = useState("");
  const [result, setResult] = useState<{ registrationRef: string; status: string } | null>(null);
  const [form, setForm] = useState({
    fullName: "",
    dateOfBirth: "",
    phone: "+233",
    email: "",
    regionId: "",
    city: "",
    preferredLanguage: "English",
    nextOfKinName: "",
    nextOfKinRelationship: "",
    nextOfKinPhone: "+233",
    nextOfKinEmail: "",
    organCodes: [] as string[],
    consentAccepted: false,
    password: "",
  });

  useEffect(() => {
    fetch("/api/lookups")
      .then((res) => res.json())
      .then(setLookups)
      .catch(() => setError("Could not load regions. Please try again."));
  }, []);

  const regionName = lookups?.regions.find((r) => r.id === form.regionId)?.name;
  const cities = useMemo(
    () => (regionName ? GHANA_CITIES_BY_REGION[regionName] ?? [] : []),
    [regionName],
  );

  function update<K extends keyof typeof form>(key: K, value: (typeof form)[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/auth/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...form, consentAccepted: true }),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Registration failed.");
      return;
    }
    setResult(data);
    setStep(4);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-10">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[var(--ol-gold)]">
        Donor intention
      </p>
      <h1 className="display mt-2 text-4xl">Register your intention</h1>
      <p className="mt-3 text-[var(--ol-muted)]">
        Selecting an organ records your intention. A clinical team confirms
        eligibility before any donation can proceed.
      </p>
      <div className="mt-6 flex flex-wrap gap-2 text-sm">
        {["Details", "Preferences", "Consent", "Confirmation"].map((label, index) => (
          <span
            key={label}
            className={`rounded-full px-3 py-1 ${
              step === index + 1
                ? "bg-[var(--ol-primary)] text-white"
                : "bg-white text-[var(--ol-muted)]"
            }`}
          >
            {index + 1}. {label}
          </span>
        ))}
      </div>

      {step === 1 && (
        <form
          className="card mt-6 grid gap-4 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            setStep(2);
          }}
        >
          <Field label="Full name">
            <input className="input" required value={form.fullName} onChange={(e) => update("fullName", e.target.value)} />
          </Field>
          <Field label="Date of birth">
            <input className="input" type="date" required value={form.dateOfBirth} onChange={(e) => update("dateOfBirth", e.target.value)} />
          </Field>
          <Field label="Phone (+233)">
            <input className="input" required value={form.phone} onChange={(e) => update("phone", e.target.value)} />
          </Field>
          <Field label="Email">
            <input className="input" type="email" required value={form.email} onChange={(e) => update("email", e.target.value)} />
          </Field>
          <Field label="Region">
            <select className="select" required value={form.regionId} onChange={(e) => update("regionId", e.target.value)}>
              <option value="">Select region</option>
              {lookups?.regions.map((region) => (
                <option key={region.id} value={region.id}>{region.name}</option>
              ))}
            </select>
          </Field>
          <Field label="City">
            <select className="select" required value={form.city} onChange={(e) => update("city", e.target.value)}>
              <option value="">Select city</option>
              {cities.map((city) => (
                <option key={city} value={city}>{city}</option>
              ))}
            </select>
          </Field>
          <Field label="Preferred language">
            <select className="select" value={form.preferredLanguage} onChange={(e) => update("preferredLanguage", e.target.value)}>
              {LANGUAGES.map((language) => (
                <option key={language}>{language}</option>
              ))}
            </select>
          </Field>
          <Field label="Next-of-kin name">
            <input className="input" required value={form.nextOfKinName} onChange={(e) => update("nextOfKinName", e.target.value)} />
          </Field>
          <Field label="Relationship">
            <input className="input" required value={form.nextOfKinRelationship} onChange={(e) => update("nextOfKinRelationship", e.target.value)} />
          </Field>
          <Field label="Next-of-kin phone">
            <input className="input" required value={form.nextOfKinPhone} onChange={(e) => update("nextOfKinPhone", e.target.value)} />
          </Field>
          <Field label="Next-of-kin email (optional)">
            <input className="input" type="email" value={form.nextOfKinEmail} onChange={(e) => update("nextOfKinEmail", e.target.value)} />
          </Field>
          <Field label="Password">
            <input className="input" type="password" required minLength={10} value={form.password} onChange={(e) => update("password", e.target.value)} />
          </Field>
          <button className="btn-primary">Continue</button>
        </form>
      )}

      {step === 2 && (
        <form
          className="card mt-6 p-6"
          onSubmit={(event) => {
            event.preventDefault();
            if (form.organCodes.length === 0) {
              setError("Select at least one organ or tissue.");
              return;
            }
            setError("");
            setStep(3);
          }}
        >
          <p className="text-sm text-[var(--ol-muted)]">
            Select the organs or tissues you would like to be considered for.
          </p>
          <div className="mt-4 space-y-3">
            {lookups?.organs.map((organ) => (
              <label key={organ.code} className="flex items-start gap-3 rounded-xl border border-[var(--ol-line)] p-3">
                <input
                  type="checkbox"
                  checked={form.organCodes.includes(organ.code)}
                  onChange={(event) => {
                    update(
                      "organCodes",
                      event.target.checked
                        ? [...form.organCodes, organ.code]
                        : form.organCodes.filter((code) => code !== organ.code),
                    );
                  }}
                />
                <span>
                  <span className="font-semibold">{organ.name}</span>
                  <span className="mt-1 block text-sm text-[var(--ol-muted)]">{organ.description}</span>
                </span>
              </label>
            ))}
          </div>
          {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
          <div className="mt-6 flex gap-3">
            <button type="button" className="btn-secondary" onClick={() => setStep(1)}>Back</button>
            <button className="btn-primary">Continue</button>
          </div>
        </form>
      )}

      {step === 3 && (
        <form className="card mt-6 p-6" onSubmit={submit}>
          <ul className="space-y-3 text-sm text-[var(--ol-muted)]">
            {CONSENT_STATEMENTS.map((statement) => (
              <li key={statement} className="rounded-xl bg-[var(--background)] p-3">{statement}</li>
            ))}
          </ul>
          <label className="mt-4 flex items-start gap-3 text-sm">
            <input
              type="checkbox"
              required
              checked={form.consentAccepted}
              onChange={(e) => update("consentAccepted", e.target.checked)}
            />
            I confirm these statements and understand this is a donor-intention registry.
          </label>
          {error && <p className="mt-3 text-sm text-rose-700">{error}</p>}
          <div className="mt-6 flex gap-3">
            <button type="button" className="btn-secondary" onClick={() => setStep(2)}>Back</button>
            <button className="btn-primary">Submit intention</button>
          </div>
        </form>
      )}

      {step === 4 && result && (
        <div className="card mt-6 p-6">
          <h2 className="display text-3xl">Your donor intention has been registered.</h2>
          <p className="mt-4">Reference: <strong>{result.registrationRef}</strong></p>
          <p className="mt-2 text-sm text-[var(--ol-muted)]">
            Status: Registered — Awaiting Verification. An administrator still needs to
            review this record. Please discuss your intention with your family or next
            of kin where appropriate.
          </p>
          <button className="btn-primary mt-6" onClick={() => router.push("/dashboard")}>
            Go to dashboard
          </button>
        </div>
      )}
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      {children}
    </label>
  );
}
