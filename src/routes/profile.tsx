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
