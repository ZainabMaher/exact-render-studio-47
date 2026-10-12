import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useProfile } from "@/lib/profile-context";
import type { Profile } from "@/lib/data";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — SkillBridge Lite" },
      { name: "description", content: "Edit your skills, projects, and experience." },
      { property: "og:title", content: "My Profile — SkillBridge Lite" },
      { property: "og:description", content: "Edit your skills, projects, and experience." },
    ],
  }),
  component: ProfilePage,
});

const fields: { key: keyof Profile; label: string; area?: boolean; hint?: string }[] = [
  { key: "name", label: "Name" },
  { key: "headline", label: "Headline" },
  { key: "about", label: "About", area: true },
  { key: "skills", label: "Skills", hint: "Separate skills with commas" },
  { key: "projects", label: "Projects", area: true },
  { key: "experience", label: "Experience", area: true },
];

function ProfilePage() {
  const { profile, isSample, save } = useProfile();
  const [form, setForm] = useState(profile);
  const [saved, setSaved] = useState(false);
  const input =
    "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-ring";

  return (
    <section className="mx-auto max-w-2xl px-5 py-12">
      <h1 className="text-3xl font-semibold">My Profile</h1>
      {isSample && (
        <p className="mt-4 rounded-lg border border-warning/30 bg-warning-soft px-4 py-3 text-sm">
          <strong>Sample profile.</strong> These details are placeholders, not your information. Replace them and save.
        </p>
      )}
      <form
        className="mt-8 space-y-5 rounded-xl border bg-card p-6 shadow-card"
        onSubmit={(e) => {
          e.preventDefault();
          save(form);
          setSaved(true);
        }}
      >
        {saved && (
          <p
            role="status"
            aria-live="polite"
            className="flex items-center gap-2 rounded-lg border border-success/30 bg-success-soft px-4 py-3 text-sm font-medium text-success"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="size-4 shrink-0" aria-hidden="true">
              <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.857-9.809a.75.75 0 00-1.214-.882l-3.483 4.79-1.88-1.88a.75.75 0 10-1.06 1.061l2.5 2.5a.75.75 0 001.137-.089l4-5.5z" clipRule="evenodd" />
            </svg>
            Profile saved. Your changes are now used across the app, including the opportunity analysis.
          </p>
        )}
        {fields.map((f) => (
          <label key={f.key} className="block text-sm font-medium">
            {f.label}
            {f.area ? (
              <textarea rows={3} className={input} value={form[f.key]}
                onChange={(e) => (setForm({ ...form, [f.key]: e.target.value }), setSaved(false))} />
            ) : (
              <input className={input} value={form[f.key]}
                onChange={(e) => (setForm({ ...form, [f.key]: e.target.value }), setSaved(false))} />
            )}
            {f.hint && <span className="mt-1 block text-xs font-normal text-muted-foreground">{f.hint}</span>}
          </label>
        ))}
        <div className="flex items-center gap-3">
          <Button type="submit">Save profile</Button>
          {saved && <span className="text-sm text-success">Profile saved.</span>}
        </div>
      </form>
    </section>
  );
}
