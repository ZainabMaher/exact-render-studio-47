import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { opportunities } from "@/lib/data";
import { SkillTag } from "@/components/SkillTag";

export const Route = createFileRoute("/opportunities/")({
  head: () => ({
    meta: [
      { title: "Opportunities — SkillBridge Lite" },
      { name: "description", content: "Browse sample opportunities and check your fit." },
      { property: "og:title", content: "Opportunities — SkillBridge Lite" },
      { property: "og:description", content: "Browse sample opportunities and check your fit." },
    ],
  }),
  component: List,
});

function List() {
  return (
    <section className="mx-auto max-w-5xl px-5 py-12">
      <h1 className="text-3xl font-semibold">Opportunities</h1>
      <p className="mt-2 text-muted-foreground">Three sample opportunities to compare your profile against.</p>
      <div className="mt-8 grid gap-5 md:grid-cols-3">
        {opportunities.map((o) => (
          <article key={o.id} className="flex flex-col rounded-xl border bg-card p-6 shadow-card">
            <p className="text-sm text-muted-foreground">{o.company}</p>
            <h2 className="mt-1 text-lg font-semibold">{o.title}</h2>
            <p className="mt-3 flex-1 text-sm text-muted-foreground">{o.description}</p>
            <div className="mt-4 flex flex-wrap gap-1.5">{o.skills.map((s) => <SkillTag key={s}>{s}</SkillTag>)}</div>
            <Button asChild variant="outline" className="mt-6">
              <Link to="/opportunities/$id" params={{ id: o.id }}>View details</Link>
            </Button>
          </article>
        ))}
      </div>
    </section>
  );
}
