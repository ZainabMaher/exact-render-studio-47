import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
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

type State = "idle" | "analyzing" | "success" | "insufficient" | "unavailable" | "error";

type Result = { relevant: string[]; gaps: string[]; nextSteps: string[] };

// Placeholder for the real AI request. When an AI service is configured,
// replace this with an actual call that returns a Result.
async function runAnalysis(): Promise<Result> {
  throw new Error("AI service is not configured.");
}

function Analysis() {
  const o = Route.useLoaderData();
  const { profile, isSample } = useProfile();
  const [state, setState] = useState<State>("idle");
  const [result, setResult] = useState<Result | null>(null);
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
    if (!AI_CONFIGURED) {
      setState("unavailable");
      return;
    }
    setState("analyzing");
    try {
      const r = await runAnalysis();
      setResult(r);
      setState("success");
    } catch {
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
            <Section title="Relevant Skills" items={result.relevant} />
            <Section title="Potential Gaps" items={result.gaps} />
            <Section title="Recommended Next Steps" items={result.nextSteps} />
            <Button size="sm" variant="outline" onClick={analyze}>Run again</Button>
          </div>
        )}

        {state === "insufficient" && (
          <Notice title="Not enough profile information" tone="warning">
            Add skills, projects, or experience to your profile before analyzing your fit.
            <Button asChild size="sm" className="mt-4"><Link to="/profile">Edit profile</Link></Button>
          </Notice>
        )}

        {state === "error" && (
          <Notice title="Something went wrong" tone="error">
            The analysis could not be completed. Please try again.
            <Button size="sm" variant="outline" className="mt-4" onClick={analyze}>Try again</Button>
          </Notice>
        )}

        {state === "unavailable" && (
          <>
            <Notice title="Real AI analysis is currently unavailable" tone="warning">
              No AI service has been configured for SkillBridge Lite yet, so no AI analysis has been performed.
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
