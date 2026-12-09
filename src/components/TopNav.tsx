import { Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { House, NotebookPen, Heart, Plane, CalendarDays } from "lucide-react";

const tabs = [
  { to: "/", label: "Home", icon: House },
  { to: "/notes", label: "NotesforU", icon: NotebookPen },
  { to: "/favourites", label: "Favourites", icon: Heart },
  { to: "/trips", label: "Trips", icon: Plane },
  { to: "/calendar", label: "Calendar", icon: CalendarDays },
] as const;

export function TopNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  const [hover, setHover] = useState<string | null>(null);
  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="fixed left-1/2 top-5 z-50 -translate-x-1/2"
    >
      <ul className="flex items-center gap-1 rounded-full border bg-card p-1.5 shadow-nav">
        {tabs.map((t) => {
          const active = t.to === "/" ? path === "/" : path.startsWith(t.to);
          const open = hover === t.to;
          const Icon = t.icon;
          return (
            <li key={t.to} onMouseEnter={() => setHover(t.to)} onMouseLeave={() => setHover(null)}>
              <Link
                to={t.to}
                aria-label={t.label}
                className="relative flex h-11 items-center rounded-full px-3.5 text-muted-foreground transition-colors hover:text-foreground data-[active=true]:text-primary-foreground"
                data-active={active}
              >
                {active && (
                  <motion.span
                    layoutId="nav-pill"
                    className="absolute inset-0 rounded-full bg-primary"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                <Icon className="relative h-5 w-5 shrink-0" strokeWidth={1.8} />
                <AnimatePresence initial={false}>
                  {open && (
                    <motion.span
                      initial={{ width: 0, opacity: 0, marginLeft: 0 }}
                      animate={{ width: "auto", opacity: 1, marginLeft: 8 }}
                      exit={{ width: 0, opacity: 0, marginLeft: 0 }}
                      transition={{ type: "spring", stiffness: 400, damping: 32 }}
                      className="relative overflow-hidden whitespace-nowrap text-sm font-medium"
                    >
                      {t.label}
                    </motion.span>
                  )}
                </AnimatePresence>
              </Link>
            </li>
          );
        })}
      </ul>
    </motion.nav>
  );
}

export function PageIn({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 24, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 180, damping: 24 }}
      className={`min-h-screen px-6 pb-16 pt-28 ${className}`}
    >
      {children}
    </motion.main>
  );
}
