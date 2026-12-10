import homeIcon from "@/assets/home.png.asset.json";
import notesIcon from "@/assets/notes.png.asset.json";
import favouritesIcon from "@/assets/favourites.png.asset.json";
import tripsIcon from "@/assets/trips.png.asset.json";
import worldIcon from "@/assets/world.png.asset.json";
import calendarIcon from "@/assets/calendar.png.asset.json";
import { Link, useRouterState } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { FrameSprig } from "./FrameSprig";

const tabs = [
  { to: "/", label: "Home", icon: homeIcon.url },
  { to: "/notes", label: "NotesforU", icon: notesIcon.url },
  { to: "/favourites", label: "Favourites", icon: favouritesIcon.url },
  { to: "/trips", label: "Trips", icon: tripsIcon.url },
  { to: "/world", label: "A mi Világunk", icon: worldIcon.url },
  { to: "/calendar", label: "Calendar", icon: calendarIcon.url },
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
      <FrameSprig variant="rise" className="pointer-events-none absolute -left-7 -top-9 z-10 h-14 w-12 origin-bottom-right animate-sway" />
      <FrameSprig variant="trail" className="pointer-events-none absolute -bottom-10 -right-8 z-10 h-12 w-14 origin-top-left animate-sway [animation-delay:-2.5s]" />
      <div className="wood-frame rounded-[22px] p-2.5">
        <ul className="wood-inset flex items-center gap-1 rounded-[16px] bg-card/95 p-1.5">
          {tabs.map((t) => {
            const active = t.to === "/" ? path === "/" : path.startsWith(t.to);
            const open = hover === t.to;
            return (
              <li key={t.to} onMouseEnter={() => setHover(t.to)} onMouseLeave={() => setHover(null)}>
                <Link
                  to={t.to}
                  aria-label={t.label}
                  onFocus={() => setHover(t.to)} onBlur={() => setHover(null)}
                  className="relative flex h-12 items-center rounded-xl p-1 text-muted-foreground transition-colors hover:text-foreground data-[active=true]:text-primary-foreground"
                  data-active={active}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-xl bg-primary shadow-[0_4px_10px_oklch(0.5_0.16_8_/_0.22)]"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <motion.img
                    src={t.icon}
                    alt=""
                    width={40}
                    height={40}
                    whileHover={{ rotate: -4, scale: 1.06 }}
                    className="relative h-10 w-10 shrink-0 rounded-xl border border-primary/15 bg-[#fffaf7] object-cover shadow-[0_3px_7px_oklch(0.35_0.08_8_/_0.18)]"
                  />
                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.span
                        initial={{ width: 0, opacity: 0, marginLeft: 0, marginRight: 0 }}
                        animate={{ width: "auto", opacity: 1, marginLeft: 8, marginRight: 6 }}
                        exit={{ width: 0, opacity: 0, marginLeft: 0, marginRight: 0 }}
                        transition={{ type: "spring", stiffness: 400, damping: 32 }}
                        className="nav-label relative overflow-hidden whitespace-nowrap text-sm font-medium"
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
      </div>
    </motion.nav>
  );
}

export function PageIn({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 24, scale: 0.985 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 180, damping: 24 }}
      className={`min-h-screen px-4 pb-16 pt-32 sm:px-6 ${className}`}
    >
      {children}
    </motion.main>
  );
}
