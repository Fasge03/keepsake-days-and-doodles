import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { CalendarDays, ChevronRight } from "lucide-react";
import { PageIn } from "../components/TopNav";
import { TogetherCounter } from "../components/TogetherCounter";
import { RandomTrip } from "../components/RandomTrip";
import { PostIt } from "../components/PostIt";
import { WoodBox } from "../components/WoodBox";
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

const spring = { type: "spring", stiffness: 140, damping: 20 } as const;

function Index() {
  return (
    <PageIn className="bg-home">
      <TogetherCounter />
      <div className="mx-auto flex max-w-6xl flex-col gap-10 pt-24 md:pt-10">
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ ...spring, delay: 0.15 }} className="min-w-0 flex-1">
            <RandomTrip />
          </motion.div>
          <motion.aside
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ ...spring, delay: 0.25 }}
            className="md:sticky md:top-32 md:w-72 md:shrink-0"
          >
            <NextEvent />
          </motion.aside>
        </div>
        <div className="flex flex-col items-center gap-10 sm:flex-row sm:items-start sm:justify-between">
          <motion.div initial={{ opacity: 0, y: 30, rotate: -8 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ ...spring, delay: 0.35 }} className="w-60">
            <PostIt title="Hankának:" storageKey="postit-hanka" tilt={-3} />
          </motion.div>
          <motion.div initial={{ opacity: 0, y: 30, rotate: 8 }} animate={{ opacity: 1, y: 0, rotate: 0 }} transition={{ ...spring, delay: 0.45 }} className="w-60">
            <PostIt title="Beninek:" storageKey="postit-beni" tilt={3} />
          </motion.div>
        </div>
      </div>
    </PageIn>
  );
}

function NextEvent() {
  const [events] = useStored<CalEvent[]>("cal-events", []);
  const today = dateKey(new Date());
  const next = [...events]
    .filter((e) => e.date >= today)
    .sort((a, b) => (a.date + (a.time ?? "")).localeCompare(b.date + (b.time ?? "")))[0];
  const d = next ? new Date(next.date + "T00:00:00") : null;
  const days = d ? Math.round((d.getTime() - new Date(today + "T00:00:00").getTime()) / 86400000) : 0;
  const when = days === 0 ? "Ma" : days === 1 ? "Holnap" : `${days} nap múlva`;

  return (
    <motion.div whileHover={{ y: -4, scale: 1.02 }} whileTap={{ scale: 0.98 }}>
      <WoodBox>
        <Link to="/calendar" className="group flex w-full items-center gap-4 p-4">
          <div className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-xl bg-primary text-primary-foreground">
            {d ? (
              <>
                <span className="text-[10px] font-semibold uppercase">{d.toLocaleDateString("hu-HU", { month: "short" })}</span>
                <span className="text-xl font-bold leading-none">{d.getDate()}</span>
              </>
            ) : (
              <CalendarDays className="h-6 w-6" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Közelgő esemény</p>
            <p className="truncate font-semibold text-foreground">{next ? next.title : "Nincs közelgő esemény"}</p>
            <p className="text-sm text-muted-foreground">
              {next ? when + (next.time ? ` · ${next.time}` : "") : "Koppints egy hozzáadásához"}
            </p>
          </div>
          <ChevronRight className="h-5 w-5 text-muted-foreground transition-transform group-hover:translate-x-1" />
        </Link>
      </WoodBox>
    </motion.div>
  );
}
