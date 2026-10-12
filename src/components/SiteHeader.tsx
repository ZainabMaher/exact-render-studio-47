import { Link } from "@tanstack/react-router";

const links = [
  { to: "/", label: "Home", exact: true },
  { to: "/profile", label: "My Profile", exact: false },
  { to: "/opportunities", label: "Opportunities", exact: false },
] as const;

export function SiteHeader() {
  return (
    <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-10">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-3 px-5 py-4">
        <Link to="/" className="font-display text-lg font-semibold">
          SkillBridge <span className="text-primary">Lite</span>
        </Link>
        <nav className="flex gap-1 text-sm">
          {links.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              activeOptions={{ exact: l.exact }}
              className="rounded-md px-3 py-2 text-muted-foreground hover:bg-muted hover:text-foreground"
              activeProps={{ className: "bg-accent !text-accent-foreground font-medium" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
