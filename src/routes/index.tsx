import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "SkillBridge Lite — Understand your fit" },
      { name: "description", content: "See how your skills and projects relate to an opportunity, and what to improve next." },
      { property: "og:title", content: "SkillBridge Lite — Understand your fit" },
      { property: "og:description", content: "See how your skills relate to an opportunity and take your next step." },
    ],
  }),
  component: Index,
});

function Index() {
  return (
    <section className="mx-auto max-w-3xl px-5 py-20 text-center sm:py-28">
      <p className="text-sm font-semibold uppercase tracking-widest text-primary">SkillBridge Lite</p>
      <h1 className="mt-4 text-4xl font-semibold sm:text-6xl">
        Understand Your Fit. Discover Your Next Step.
      </h1>
      <p className="mx-auto mt-6 max-w-xl text-lg text-muted-foreground">
        For students, recent graduates, and early-career professionals: compare your documented
        skills, projects, and experience with a professional opportunity — and see what to improve.
      </p>
      <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
        <Button asChild size="lg"><Link to="/opportunities">Explore Opportunities</Link></Button>
        <Button asChild size="lg" variant="outline"><Link to="/profile">Complete My Profile</Link></Button>
      </div>
    </section>
  );
}
