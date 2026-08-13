"use client";

import { FormEvent, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { GHANA_CITIES_BY_REGION, LANGUAGES } from "@/lib/ghana";

export default function PreferencesForm({
  withdrawn,
  regions,
  organs,
  current,
}: {
  withdrawn: boolean;
  regions: { id: string; name: string }[];
  organs: { code: string; name: string }[];
  current: { regionId: string; city: string; preferredLanguage: string; organCodes: string[] };
}) {
  const router = useRouter();
  const [form, setForm] = useState(current);
  const [message, setMessage] = useState("");
  const regionName = regions.find((r) => r.id === form.regionId)?.name;
  const cities = useMemo(
    () => (regionName ? GHANA_CITIES_BY_REGION[regionName] ?? [] : []),
    [regionName],
  );

  async function save(event: FormEvent) {
    event.preventDefault();
    const response = await fetch("/api/donors/me", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    setMessage(response.ok ? "Preferences saved." : data.error ?? "Could not save.");
    if (response.ok) router.refresh();
  }

  if (withdrawn) {
    return <p className="card p-6">This intention has been withdrawn and cannot be updated.</p>;
  }

  return (
    <form className="card grid gap-4 p-6" onSubmit={save}>
      <label className="block">
        <span className="label">Region</span>
        <select className="select" value={form.regionId} onChange={(e) => setForm({ ...form, regionId: e.target.value, city: "" })}>
          {regions.map((region) => (
            <option key={region.id} value={region.id}>{region.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">City</span>
        <select className="select" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
          {cities.map((city) => (
            <option key={city}>{city}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">Preferred language</span>
        <select className="select" value={form.preferredLanguage} onChange={(e) => setForm({ ...form, preferredLanguage: e.target.value })}>
          {LANGUAGES.map((language) => (
            <option key={language}>{language}</option>
          ))}
        </select>
      </label>
      <div>
        <p className="label">Organs and tissues</p>
        <div className="space-y-2">
          {organs.map((organ) => (
            <label key={organ.code} className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.organCodes.includes(organ.code)}
                onChange={(event) => {
                  setForm({
                    ...form,
                    organCodes: event.target.checked
                      ? [...form.organCodes, organ.code]
                      : form.organCodes.filter((code) => code !== organ.code),
                  });
                }}
              />
              {organ.name}
            </label>
          ))}
        </div>
      </div>
      {message && <p className="text-sm">{message}</p>}
      <button className="btn-primary w-fit">Save preferences</button>
    </form>
  );
}
