"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function NewCaseForm({
  organs,
  regions,
}: {
  organs: { id: string; name: string }[];
  regions: { id: string; name: string }[];
}) {
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const response = await fetch("/api/cases", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organTypeId: form.get("organTypeId"),
        regionId: form.get("regionId"),
        city: form.get("city"),
        urgencyLabel: form.get("urgencyLabel"),
        administrativeNotes: form.get("administrativeNotes"),
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      setMessage(data.error ?? "Could not create case.");
      return;
    }
    setMessage(
      `Created ${data.caseRef}. Preliminary filter found ${data.matching.createdCount} potential match(es). Clinical review required.`,
    );
    formEl.reset();
    router.refresh();
  }

  return (
    <form className="card grid gap-4 p-6 md:grid-cols-2" onSubmit={submit}>
      <label className="block">
        <span className="label">Organ requested</span>
        <select className="select" name="organTypeId" required>
          {organs.map((organ) => (
            <option key={organ.id} value={organ.id}>{organ.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">Region</span>
        <select className="select" name="regionId" required>
          {regions.map((region) => (
            <option key={region.id} value={region.id}>{region.name}</option>
          ))}
        </select>
      </label>
      <label className="block">
        <span className="label">City (optional)</span>
        <input className="input" name="city" />
      </label>
      <label className="block">
        <span className="label">Urgency</span>
        <select className="select" name="urgencyLabel">
          <option value="ROUTINE">Routine</option>
          <option value="TIME_SENSITIVE">Time-sensitive</option>
        </select>
      </label>
      <label className="block md:col-span-2">
        <span className="label">Case notes</span>
        <textarea className="textarea" name="administrativeNotes" rows={3} />
      </label>
      {message && <p className="md:col-span-2 text-sm">{message}</p>}
      <button className="btn-primary w-fit">Create case and find matches</button>
    </form>
  );
}
