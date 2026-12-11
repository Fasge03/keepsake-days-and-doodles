import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Plus, Trash2, X } from "lucide-react";
import { Button } from "../components/ui/button";
import { Countdown } from "../components/Countdown";
import { WoodBox } from "../components/WoodBox";
import { PageIn } from "../components/TopNav";
import { useStored, uid, dateKey, type CalEvent } from "../lib/store";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/calendar")({
  head: () => pageHead("Calendar", "Our shared calendar of events."),
  component: CalendarPage,
});

const MIN = new Date(2025, 7, 1);
const START_DAY = "2025-08-26";
const WD = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function CalendarPage() {
  const now = new Date();
  const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const [dir, setDir] = useState(0);
  const [events, setEvents] = useStored<CalEvent[]>("cal-events", []);
  const [selected, setSelected] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [time, setTime] = useState("");
  const today = dateKey(now);

  const canPrev = month > MIN;
  const go = (n: number) => {
    if (n < 0 && !canPrev) return;
    setDir(n);
    setMonth(new Date(month.getFullYear(), month.getMonth() + n, 1));
  };

  const first = (month.getDay() + 6) % 7;
  const total = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells: (Date | null)[] = [
    ...Array.from({ length: first }, () => null),
    ...Array.from({ length: total }, (_, i) => new Date(month.getFullYear(), month.getMonth(), i + 1)),
  ];

  const add = () => {
    if (!selected || !title.trim()) return;
    const ev: CalEvent = { id: uid(), date: selected, title: title.trim() };
    if (time) ev.time = time;
    setEvents((p) => [...p, ev]);
    setTitle("");
    setTime("");
  };
  const dayEvents = events.filter((e) => e.date === selected);

  return (
    <PageIn className="bg-cal">
      <div className="mx-auto max-w-4xl">
        <div className="flex justify-center">
          <Countdown storageKey="calendar-countdown" fixedLabel="T" completionLabel="Együtt<3" showSeconds={false} />
        </div>
        <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.h1
              key={month.toISOString()}
              initial={{ opacity: 0, y: dir * 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -dir * 20 }}
              className="text-3xl font-semibold text-foreground"
            >
              {month.toLocaleDateString("en-US", { month: "long" })}{" "}
              <span className="text-muted-foreground">{month.getFullYear()}</span>
            </motion.h1>
          </AnimatePresence>
          <div className="flex gap-2">
            <Button variant="outline" size="icon" aria-label="Previous month" disabled={!canPrev} onClick={() => go(-1)} className="rounded-full border bg-card p-2.5 shadow-nav transition hover:scale-105 disabled:opacity-30">
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <Button onClick={() => { setDir(0); setMonth(new Date(now.getFullYear(), now.getMonth(), 1)); }} className="rounded-full border border-primary/30 bg-card px-4 text-sm font-medium text-primary shadow-nav transition hover:scale-105">
              Today
            </Button>
            <Button variant="outline" size="icon" aria-label="Next month" onClick={() => go(1)} className="rounded-full border bg-card p-2.5 shadow-nav transition hover:scale-105">
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
        </div>

        <WoodBox><div className="overflow-hidden p-2 sm:p-4">
          <div className="grid grid-cols-7 pb-2">
            {WD.map((w) => (
              <div key={w} className="text-center text-xs font-semibold uppercase text-muted-foreground">{w}</div>
            ))}
          </div>
          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={month.toISOString()}
              initial={{ opacity: 0, x: dir * 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -dir * 40 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
              className="grid grid-cols-7 gap-1.5"
            >
              {cells.map((c, i) => {
                if (!c) return <div key={i} />;
                const k = dateKey(c);
                const disabled = k < START_DAY;
                const evs = events.filter((e) => e.date === k);
                const isToday = k === today;
                return (
                  <motion.button
                    key={k}
                    disabled={disabled}
                    whileHover={disabled ? {} : { scale: 1.04 }}
                    whileTap={disabled ? {} : { scale: 0.96 }}
                    onClick={() => setSelected(k)}
                    className={`min-w-0 flex aspect-square flex-col items-start rounded-2xl p-2 text-left transition-colors md:aspect-[1.2] ${
                      isToday ? "bg-today text-today-foreground" : "hover:bg-secondary"
                    } ${disabled ? "opacity-25" : ""} ${selected === k && !isToday ? "ring-2 ring-primary" : ""}`}
                  >
                    <span className="text-sm font-semibold">{c.getDate()}</span>
                    <div className="mt-auto flex w-full flex-col gap-0.5">
                      {evs.slice(0, 2).map((e) => (
                        <span key={e.id} className={`block max-w-full truncate rounded-md px-1 text-[10px] font-medium ${isToday ? "bg-today-foreground/20" : "bg-secondary text-foreground"}`}>
                          {e.title}
                        </span>
                      ))}
                      {evs.length > 2 && <span className="text-[10px]">+{evs.length - 2}</span>}
                    </div>
                  </motion.button>
                );
              })}
            </motion.div>
          </AnimatePresence>
        </div></WoodBox>
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div className="fixed inset-0 z-40 flex items-center justify-center bg-foreground/20 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelected(null)}>
            <motion.div
              initial={{ y: 40, scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 40, scale: 0.95, opacity: 0 }}
              transition={{ type: "spring", stiffness: 320, damping: 28 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-card p-6 shadow-soft"
            >
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-xl font-semibold">
                  {new Date(selected + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}
                </h2>
                <Button aria-label="Close" onClick={() => setSelected(null)} className="rounded-full p-1.5 hover:bg-secondary"><X className="h-5 w-5" /></Button>
              </div>
              <ul className="mb-4 space-y-2">
                {dayEvents.length === 0 && <li className="text-sm text-muted-foreground">No events yet.</li>}
                {dayEvents.map((e) => (
                  <motion.li layout key={e.id} className="flex items-center justify-between rounded-xl bg-secondary px-3 py-2">
                    <span className="text-sm font-medium">{e.time && <span className="mr-2 text-muted-foreground">{e.time}</span>}{e.title}</span>
                    <Button aria-label="Delete event" onClick={() => setEvents((p) => p.filter((x) => x.id !== e.id))} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                  </motion.li>
                ))}
              </ul>
              <div className="flex flex-wrap gap-2">
                <input value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="Event name" className="min-w-0 flex-1 rounded-xl border bg-background px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-ring" />
                <input type="time" value={time} onChange={(e) => setTime(e.target.value)} className="rounded-xl border bg-background px-2 text-sm" />
                <Button aria-label="Add event" onClick={add} className="rounded-xl bg-primary px-3 text-primary-foreground transition hover:scale-105"><Plus className="h-4 w-4" /></Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageIn>
  );
}
