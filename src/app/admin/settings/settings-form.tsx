"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function SettingsForm({
  values,
}: {
  values: {
    requireVerifiedDonor: boolean;
    requireSameRegion: boolean;
    requireActivePreference: boolean;
    requireNotWithdrawn: boolean;
  };
}) {
  const router = useRouter();
  const [form, setForm] = useState(values);
  const [message, setMessage] = useState("");

  async function save(event: FormEvent) {
    event.preventDefault();
    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value ? "true" : "false"]),
    );
    const response = await fetch("/api/admin/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    setMessage(response.ok ? "Matching configuration saved." : "Could not save settings.");
    if (response.ok) router.refresh();
  }

  return (
    <form className="card space-y-3 p-6" onSubmit={save}>
      {(
        [
          ["requireVerifiedDonor", "Require verified donor status"],
          ["requireSameRegion", "Require same Ghanaian region"],
          ["requireActivePreference", "Require a matching organ/tissue intention"],
          ["requireNotWithdrawn", "Exclude withdrawn registrations"],
        ] as const
      ).map(([key, label]) => (
        <label key={key} className="flex items-center gap-3">
          <input
            type="checkbox"
            checked={form[key]}
            onChange={(event) => setForm({ ...form, [key]: event.target.checked })}
          />
          {label}
        </label>
      ))}
      {message && <p className="text-sm">{message}</p>}
      <button className="btn-primary">Save matching rules</button>
    </form>
  );
}
