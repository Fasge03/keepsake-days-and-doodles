import icon1 from "@/assets/icon-1.webp.asset.json";
import icon2 from "@/assets/icon-2.webp.asset.json";
import icon3 from "@/assets/icon-3.webp.asset.json";
import icon4 from "@/assets/icon-4.webp.asset.json";
import icon5 from "@/assets/icon-5.webp.asset.json";
import icon6 from "@/assets/icon-6.webp.asset.json";
import { Link, useRouterState } from "@tanstack/react-router";
import { motion } from "motion/react";

const icons = [icon1.url,icon2.url,icon3.url,icon4.url,icon5.url,icon6.url];
const tabs = [
  { to: "/", label: "Home" },
  { to: "/notes", label: "Notes" },
  { to: "/favourites", label: "Favourites" },
  { to: "/trips", label: "Trips" },
  { to: "/world", label: "A mi Világunk" },
  { to: "/calendar", label: "Calendar" },
] as const;

export function TopNav() {
  const path = useRouterState({ select: (s) => s.location.pathname });
  return (
    <motion.nav
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 24 }}
      className="fixed left-1/2 top-4 z-50 w-[min(94vw,740px)] -translate-x-1/2"
    >
      <div className="rounded-[22px] border border-primary/25 bg-nav-surface p-1.5 shadow-nav-shell backdrop-blur-md">
        <ul className="flex items-center justify-between gap-0.5 rounded-[16px] bg-nav-inner p-1">
          {tabs.map((t) => {
            const active = t.to === "/" ? path === "/" : path.startsWith(t.to);
            return (
              <li key={t.to} className="min-w-0 flex-1">
                <Link
                  to={t.to}
                  aria-label={t.label}
                  className="relative flex h-[58px] w-full flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-muted-foreground transition-colors hover:text-foreground data-[active=true]:text-primary-foreground sm:h-[66px]"
                  data-active={active}
                >
                  {active && (
                    <motion.span
                      layoutId="nav-pill"
                      className="absolute inset-0 rounded-xl bg-primary shadow-nav-active"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <motion.span
                    whileHover={{ rotate: -4, scale: 1.06 }}
                    className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center sm:h-9 sm:w-9"
                  >
                    <img aria-hidden="true" src={icons[tabs.indexOf(t)]} alt="" className="h-full w-full rounded-[10px] object-cover" />
                  </motion.span>
                  <span className="relative z-10 max-w-full truncate whitespace-nowrap text-[10px] font-medium sm:text-xs">{t.label}</span>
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
