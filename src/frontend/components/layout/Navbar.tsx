import { Link, useLocation, NavLink } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/Button";

const NAV_ITEMS = [
  { path: "/", label: "Dashboard" },
  { path: "/listings", label: "Listings" },
  { path: "/prospects", label: "Prospects" },
  { path: "/leads", label: "Leads" },
  { path: "/viewings", label: "Viewings" },
  { path: "/reports", label: "Reports" },
  { path: "/settings", label: "Settings" },
];

export function Navbar() {
  const location = useLocation();

  return (
    <header className="sticky top-0 z-40 bg-surface/80 backdrop-blur-md border-b border-border">
      <nav className="container-page" aria-label="Main navigation">
        <div className="flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 font-display font-semibold text-lg text-fg" aria-label="RayneOps Realty Home">
            <svg width="28" height="28" viewBox="0 0 32 32" fill="none" className="text-accent" aria-hidden="true">
              <rect width="32" height="32" rx="8" fill="currentColor"/>
              <path d="M8 16V22M16 12V22M24 8V22" stroke="white" strokeWidth="2.5" strokeLinecap="round"/>
            </svg>
            <span>RayneOps Realty</span>
          </Link>

          <div className="hidden md:flex items-center gap-1">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.path}
                to={item.path}
                className={({ isActive }) =>
                  cn(
                    "px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    isActive
                      ? "bg-accent-soft text-accent-text"
                      : "text-fg-muted hover:text-fg hover:bg-bg"
                  )
                }
              >
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" asChild>
              <Link to="/settings/integrations">Integrations</Link>
            </Button>
            <Button size="sm" asChild>
              <Link to="/prospects/new">New Prospect</Link>
            </Button>
          </div>
        </div>
      </nav>
    </header>
  );
}