"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { FACILITY_TYPES, GHANA_CITIES_BY_REGION } from "@/lib/ghana";

export default function HospitalRegisterForm() {
  const [regions, setRegions] = useState<{ id: string; name: string }[]>([]);
  const [error, setError] = useState("");
  const [done, setDone] = useState<{ organisationRef: string } | null>(null);
  const [form, setForm] = useState<Record<string, string>>({
    name: "",
    facilityType: "Teaching hospital",
    regionId: "",
    city: "",
    address: "",
    officialContactName: "",
    telephone: "+233",
    email: "",
    authorisedRepName: "",
    authorisedRepRole: "",
    staffFullName: "",
    staffJobTitle: "",
    staffEmail: "",
    staffPhone: "+233",
    password: "",
  });

  useEffect(() => {
    fetch("/api/lookups")
      .then((res) => res.json())
      .then((data) => setRegions(data.regions ?? []));
  }, []);

  const regionName = regions.find((r) => r.id === form.regionId)?.name;
  const cities = useMemo(
    () => (regionName ? GHANA_CITIES_BY_REGION[regionName] ?? [] : []),
    [regionName],
  );

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/organisations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await response.json();
    if (!response.ok) {
      setError(data.error ?? "Could not register organisation.");
      return;
    }
    setDone(data);
  }

  if (done) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12">
        <div className="card p-6">
          <h1 className="display text-3xl">Organisation submitted</h1>
          <p className="mt-3">Reference: <strong>{done.organisationRef}</strong></p>
          <p className="mt-2 text-[var(--ol-muted)]">
            Status: Pending Verification. Staff cannot access donor-related case tools
            until an administrator verifies this organisation.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12">
      <h1 className="display text-4xl">Register your hospital</h1>
      <p className="mt-3 text-[var(--ol-muted)]">
        Teaching hospitals, regional hospitals, and other facilities can join.
        We check the organisation before staff can see cases.
      </p>
      <form className="card mt-6 grid gap-4 p-6" onSubmit={submit}>
        {[
          ["name", "Organisation name"],
          ["address", "Address"],
          ["officialContactName", "Official contact"],
          ["telephone", "Telephone"],
          ["email", "Organisation email"],
          ["authorisedRepName", "Authorised representative"],
          ["authorisedRepRole", "Representative role"],
          ["staffFullName", "Staff account name"],
          ["staffJobTitle", "Staff job title"],
          ["staffEmail", "Staff email"],
          ["staffPhone", "Staff phone"],
          ["password", "Staff password"],
        ].map(([key, label]) => (
          <label key={key} className="block">
            <span className="label">{label}</span>
            <input
              className="input"
              required
              type={key.includes("email") ? "email" : key === "password" ? "password" : "text"}
              value={(form as Record<string, string>)[key]}
              onChange={(e) => setForm({ ...form, [key]: e.target.value })}
            />
          </label>
        ))}
        <label className="block">
          <span className="label">Facility type</span>
          <select className="select" value={form.facilityType} onChange={(e) => setForm({ ...form, facilityType: e.target.value })}>
            {FACILITY_TYPES.map((type) => (
              <option key={type}>{type}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">Region</span>
          <select className="select" required value={form.regionId} onChange={(e) => setForm({ ...form, regionId: e.target.value, city: "" })}>
            <option value="">Select region</option>
            {regions.map((region) => (
              <option key={region.id} value={region.id}>{region.name}</option>
            ))}
          </select>
        </label>
        <label className="block">
          <span className="label">City</span>
          <select className="select" required value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}>
            <option value="">Select city</option>
            {cities.map((city) => (
              <option key={city}>{city}</option>
            ))}
          </select>
        </label>
        {error && <p className="text-sm form-error">{error}</p>}
        <button className="btn-clay">Submit for verification</button>
      </form>
    </div>
  );
}
