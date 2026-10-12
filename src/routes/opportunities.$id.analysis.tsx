import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { getOpportunity } from "@/lib/data";
import { useProfile } from "@/lib/profile-context";

export const Route = createFileRoute("/opportunities/$id/analysis")({
  loader: ({ params }) => {
    const o = getOpportunity(params.id);
    if (!o) throw notFound();
    return o;
  },
  head: ({ loaderData }) => ({
    meta: [
      { title: `Fit Analysis${loaderData ? ` — ${loaderData.title}` : ""} — SkillBridge Lite` },
      { name: "description", content: "Relevant skills, potential gaps, and recommended next steps." },
      { property: "og:title", content: "AI Fit Analysis — SkillBridge Lite" },
      { property: "og:description", content: "Relevant skills, potential gaps, and next steps." },
    ],
  }),
  component: Analysis,
});

// No AI service is configured in this prototype.
const AI_CONFIGURED = false;

type State = "loading" | "insufficient" | "unavailable" | "error";

function Analysis() {
  const o = Route.useLoaderData();
  const { profile, isSample } = useProfile();
  const [state, setState] = useState<State>("loading");
  const [showDemo, setShowDemo] = useState(false);

  const enough = [profile.skills, profile.projects, profile.experience].some((v) => v.trim().length > 2);

  useEffect(() => {
    setState("loading");
    const t = setTimeout(() => {
      if (!enough) setState("insufficient");
      else if (!AI_CONFIGURED) setState("unavailable");
      else setState("error");
    }, 500);
    return () => clearTimeout(t);
  }, [enough, o.id]);

  // Simple keyword comparison, used only for the labeled demonstration.
  const mine = profile.skills.toLowerCase().split(",").map((s) => s.trim()).filter(Boolean);
  const matched = o.skills.filter((s) => mine.includes(s.toLowerCase()));
  const gaps = o.skills.filter((s) => !mine.includes(s.toLowerCase()));

  return (
    <section className="mx-auto max-w-3xl px-5 py-12">
      <Link to="/opportunities/$id" params={{ id: o.id }} className="text-sm text-muted-foreground hover:text-foreground">
        ← Back to {o.title}
      </Link>
      <h1 className="mt-4 text-3xl font-semibold">AI Fit Analysis</h1>
      <p className="mt-2 text-muted-foreground">
        {profile.name || "Your profile"}{isSample && " (sample profile)"} · {o.title} at {o.company}
      </p>

      <div className="mt-8">
        {state === "loading" && (
          <Notice title="Preparing analysis…" tone="muted">Checking your profile and the selected opportunity.</Notice>
        )}
        {state === "insufficient" && (
          <Notice title="Not enough profile information" tone="warning">
            Add skills, projects, or experience to your profile before analyzing your fit.
            <Button asChild size="sm" className="mt-4"><Link to="/profile">Edit profile</Link></Button>
          </Notice>
        )}
        {state === "error" && (
          <Notice title="Something went wrong" tone="error">The analysis could not be completed. Please try again.</Notice>
        )}
        {state === "unavailable" && (
          <>
            <Notice title="Real AI analysis is currently unavailable" tone="warning">
              No AI service is configured for SkillBridge Lite yet, so no AI analysis has been performed.
              {!showDemo && (
                <Button size="sm" variant="outline" className="mt-4" onClick={() => setShowDemo(true)}>
                  Show demonstration example
                </Button>
              )}
            </Notice>
            {showDemo && (
              <div className="mt-6 rounded-xl border-2 border-dashed border-warning/50 p-5">
                <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-warning">
                  Demonstration example — not an AI analysis. Based only on a simple keyword match of listed skills.
                </p>
                <div className="space-y-4">
                  <Section title="Relevant Skills" items={matched.length ? matched : ["No listed skills match exactly."]} />
                  <Section title="Potential Gaps" items={gaps.length ? gaps : ["No gaps among the listed required skills."]} />
                  <Section
                    title="Recommended Next Steps"
                    items={gaps.length
                      ? gaps.map((g) => `Build a small project that demonstrates ${g}, then add it to your profile.`)
                      : ["Highlight projects that show these skills in your profile."]}
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}

function Notice({ title, tone, children }: { title: string; tone: "muted" | "warning" | "error"; children: React.ReactNode }) {
  const cls = { muted: "bg-muted", warning: "bg-warning-soft border-warning/30", error: "bg-destructive/10 border-destructive/30" }[tone];
  return (
    <div className={`flex flex-col items-start rounded-xl border p-5 ${cls}`} role="status">
      <h2 className="font-semibold">{title}</h2>
      <div className="mt-1 flex flex-col items-start text-sm text-muted-foreground">{children}</div>
    </div>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-card">
      <h3 className="font-semibold">{title}</h3>
      <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-muted-foreground">{items.map((i) => <li key={i}>{i}</li>)}</ul>
    </div>
  );
}
