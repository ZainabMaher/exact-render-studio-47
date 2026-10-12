import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { getOpportunity } from "@/lib/data";
import { SkillTag } from "@/components/SkillTag";

export const Route = createFileRoute("/opportunities/$id/")({
  loader: ({ params }) => {
    const o = getOpportunity(params.id);
    if (!o) throw notFound();
    return o;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: loaderData ? `${loaderData.title} at ${loaderData.company} — SkillBridge Lite` : "Opportunity not found" },
      { name: "description", content: loaderData?.description ?? "" },
      { property: "og:title", content: loaderData?.title ?? "Opportunity" },
      { property: "og:description", content: loaderData?.description ?? "" },
    ],
  }),
  component: Details,
});

function Details() {
  const o = Route.useLoaderData();
  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <Link to="/opportunities" className="text-sm text-muted-foreground hover:text-foreground">← All opportunities</Link>
      <div className="mt-4 rounded-xl border bg-card p-8 shadow-card">
        <p className="text-sm text-muted-foreground">{o.company}</p>
        <h1 className="mt-1 text-3xl font-semibold">{o.title}</h1>
        <p className="mt-4 text-muted-foreground">{o.description}</p>
        <h2 className="mt-8 text-sm font-semibold uppercase tracking-wider">Required skills</h2>
        <div className="mt-3 flex flex-wrap gap-1.5">{o.skills.map((s) => <SkillTag key={s}>{s}</SkillTag>)}</div>
        <h2 className="mt-8 text-sm font-semibold uppercase tracking-wider">Responsibilities</h2>
        <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm">{o.responsibilities.map((r) => <li key={r}>{r}</li>)}</ul>
        <Button asChild size="lg" className="mt-8">
          <Link to="/opportunities/$id/analysis" params={{ id: o.id }}>Analyze My Fit</Link>
        </Button>
      </div>
    </section>
  );
}
