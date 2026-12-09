import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { CalendarDays, ChevronRight } from "lucide-react";
import { PageIn } from "../components/TopNav";
import { useStored, dateKey, type CalEvent } from "../lib/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Home — Our Little World" },
      { name: "description", content: "Your next event at a glance." },
      { property: "og:title", content: "Home — Our Little World" },
      { property: "og:description", content: "Your next event at a glance." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const [events] = useStored<CalEvent[]>("cal-events", []);
  const today = dateKey(new Date());
  const next = [...events]
    .filter((e) => e.date >= today)
    .sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")))[0];
  const d = next ? new Date(next.date + "T00:00:00") : null;
  const days = d ? Math.round((d.getTime() - new Date(today + "T00:00:00").getTime()) / 86400000) : 0;

  return (
    <PageIn className="bg-home flex flex-col items-center justify-center">
      <motion.h1
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, type: "spring", stiffness: 140, damping: 20 }}
        className="text-center text-5xl font-semibold tracking-tight text-foreground md:text-7xl"
      >
        Welcome home.
      </motion.h1>
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25, type: "spring", stiffness: 140, damping: 20 }}
        whileHover={{ y: -4, scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="mt-12"
      >
        <Link
          to="/calendar"
          className="group flex w-80 items-center gap-4 rounded-3xl border bg-card p-5 shadow-soft"
        >
          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl bg-today text-today-foreground">
            {d ? (
              <>
                <span className="text-[10px] font-semibold uppercase">
                  {d.toLocaleDateString("en-US", { month: "short" })}
                </span>
                <span className="text-xl font-bold leading-none">{d.getDate()}</span>
              </>
            ) : (
              <CalendarDays className="h-6 w-6" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Next up</p>
            <p className="truncate font-semibold text-foreground">{next ? next.title : "No upcoming events"}</p>
            <p className="text-sm text-muted-foreground">
              {next ? (days === 0 ? "Today" : days === 1 ? "Tomorrow" : `In ${days} days`) + (next.time ? ` · ${next.time}` : "") : "Tap to add one"}
            </p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
        </Link>
      </motion.div>
    </PageIn>
  );
}
