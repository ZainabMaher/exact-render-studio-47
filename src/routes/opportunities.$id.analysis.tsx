import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getOpportunity } from "@/lib/data";
import { useProfile } from "@/lib/profile-context";
import { useServerFn } from "@tanstack/react-start";
import { analyzeFit, type FitResult } from "@/lib/fit-analysis.functions";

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

type State = "idle" | "analyzing" | "success" | "insufficient" | "unavailable" | "invalid" | "error";

function Analysis() {
  const o = Route.useLoaderData();
  const { profile, isSample } = useProfile();
  const [state, setState] = useState<State>("idle");
  const [result, setResult] = useState<FitResult | null>(null);
  const [message, setMessage] = useState("");
  const run = useServerFn(analyzeFit);
  const [showDemo, setShowDemo] = useState(false);

  const enough = [profile.skills, profile.projects, profile.experience].some((v) => v.trim().length > 2);

  // Reset when the profile or opportunity changes so stale results are never shown.
  useEffect(() => {
    setState("idle");
    setResult(null);
    setShowDemo(false);
  }, [profile, o.id]);

  async function analyze() {
    if (!enough) {
      setState("insufficient");
      return;
    }
    setState("analyzing");
    try {
      const { id: _id, ...opportunity } = o;
      const r = await run({ data: { profile, opportunity } });
      if (r.ok) {
        setResult(r.result);
        setState("success");
      } else {
        setMessage(r.message);
        setState(r.kind);
      }
    } catch {
      setMessage("The analysis could not be completed. Please try again.");
      setState("error");
    }
  }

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
        {state === "idle" && (
          <Notice title="Ready to analyze" tone="muted">
            Compare your saved profile against this opportunity to see relevant skills, potential gaps, and recommended next steps.
            <Button size="sm" className="mt-4" onClick={analyze}>Run analysis</Button>
          </Notice>
        )}

        {state === "analyzing" && (
          <Notice title="Analyzing your fit…" tone="muted">
            <span className="inline-flex items-center gap-2">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              This may take a moment. Please don't close this page.
            </span>
          </Notice>
        )}

        {state === "success" && result && (
          <div className="space-y-4">
            <p className="text-xs text-muted-foreground">AI-generated analysis based only on your saved profile. It is guidance, not a prediction of hiring outcomes.</p>
            <Section title="Relevant Skills" empty="No clearly relevant skills were found in your profile." items={result.relevantSkills.map((r) => ({ h: r.item, d: `Evidence: ${r.evidence} — ${r.relevance}` }))} />
            <Section title="Potential Gaps" empty="No gaps were identified." items={result.potentialGaps.map((g) => ({ h: g.requirement, d: g.reason }))} />
            <Section title="Recommended Next Steps" empty="No next steps suggested." items={result.recommendedNextSteps.map((n) => ({ h: n.action, d: n.reason }))} />
            <Button size="sm" variant="outline" onClick={analyze}>Run again</Button>
          </div>
        )}

        {state === "insufficient" && (
          <Notice title="Not enough profile information" tone="warning">
            Add skills, projects, or experience to your profile before analyzing your fit.
            <Button asChild size="sm" className="mt-4"><Link to="/profile">Edit profile</Link></Button>
          </Notice>
        )}

        {state === "invalid" && (
          <Notice title="The result couldn't be verified" tone="error">
            {message}
            <Button size="sm" variant="outline" className="mt-4" onClick={analyze}>Try again</Button>
          </Notice>
        )}

        {state === "error" && (
          <Notice title="Something went wrong" tone="error">
            {message || "The analysis could not be completed. Please try again."}
            <Button size="sm" variant="outline" className="mt-4" onClick={analyze}>Try again</Button>
          </Notice>
        )}

        {state === "unavailable" && (
          <>
            <Notice title="Real AI analysis is currently unavailable" tone="warning">
              {message} No AI analysis has been performed.
              <Button size="sm" variant="outline" className="mt-4" onClick={analyze}>Try again</Button>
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
                  <Section title="Relevant Skills" empty="No listed skills match exactly." items={matched.map((m) => ({ h: m }))} />
                  <Section title="Potential Gaps" empty="No gaps among the listed required skills." items={gaps.map((g) => ({ h: g }))} />
                  <Section
                    title="Recommended Next Steps"
                    empty="Highlight projects that show these skills in your profile."
                    items={gaps.map((g) => ({ h: `Build a small project that demonstrates ${g}, then add it to your profile.` }))}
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

function Section({ title, items, empty }: { title: string; items: { h: string; d?: string }[]; empty: string }) {
  return (
    <div className="rounded-xl border bg-card p-5 shadow-card">
      <h3 className="font-semibold">{title}</h3>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-muted-foreground">{empty}</p>
      ) : (
        <ul className="mt-2 list-disc space-y-2 pl-5 text-sm">
          {items.map((i, k) => (
            <li key={k}>
              <span className="font-medium text-foreground">{i.h}</span>
              {i.d && <span className="block text-muted-foreground">{i.d}</span>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
