import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pencil } from "lucide-react";
import { useStored, dateKey } from "../lib/store";

function elapsed(start: Date, now: Date) {
  let years = now.getFullYear() - start.getFullYear();
  let months = now.getMonth() - start.getMonth();
  let days = now.getDate() - start.getDate();
  if (days < 0) {
    months -= 1;
    days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const sinceMidnight = Math.floor((now.getTime() - new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime()) / 1000);
  return {
    years,
    months,
    days,
    hours: Math.floor(sinceMidnight / 3600),
    minutes: Math.floor((sinceMidnight % 3600) / 60),
    seconds: sinceMidnight % 60,
  };
}

export function TogetherCounter() {
  const [start, setStart, ready] = useStored<string | null>("together-since", null);
  const [now, setNow] = useState<Date | null>(null);
  const [detailed, setDetailed] = useState(false);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!ready || !now) return null;

  const showForm = editing || !start;
  const t = start ? elapsed(new Date(start + "T00:00:00"), now) : null;

  return (
    <div className="fixed left-4 top-28 z-40 md:left-6 md:top-6">
      {showForm ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const v = new FormData(e.currentTarget).get("since");
            if (typeof v === "string" && v) {
              setStart(v);
              setEditing(false);
            }
          }}
          className="flex flex-col gap-2 rounded-2xl border bg-card/90 p-3 shadow-soft backdrop-blur"
        >
          <label htmlFor="since" className="text-xs font-medium text-muted-foreground">
            Mióta vagytok együtt?
          </label>
          <input
            id="since"
            name="since"
            type="date"
            required
            max={dateKey(now)}
            defaultValue={start ?? ""}
            className="rounded-lg border bg-background px-2 py-1.5 text-sm"
          />
          <button type="submit" className="rounded-lg bg-primary py-1.5 text-sm font-medium text-primary-foreground">
            Mentés
          </button>
        </form>
      ) : (
        t && (
          <div className="group relative">
            <button
              type="button"
              onClick={() => setDetailed((d) => !d)}
              aria-expanded={detailed}
              aria-label={detailed ? "Óra és másodperc elrejtése" : "Óra és másodperc mutatása"}
              className="flex flex-col items-start rounded-2xl border bg-card/85 px-4 py-2.5 text-left shadow-soft backdrop-blur transition hover:bg-card"
            >
              <span className="font-semibold tabular-nums tracking-tight text-foreground">
                {t.years}yr {t.months}m {t.days}d
              </span>
              <AnimatePresence initial={false}>
                {detailed && (
                  <motion.span
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden text-sm tabular-nums text-muted-foreground"
                  >
                    {t.hours}h {String(t.minutes).padStart(2, "0")}min {String(t.seconds).padStart(2, "0")}s
                  </motion.span>
                )}
              </AnimatePresence>
              <span className="font-hand text-2xl leading-none text-primary">Together</span>
            </button>
            <button
              type="button"
              onClick={() => setEditing(true)}
              aria-label="Kezdő dátum módosítása"
              className="absolute -right-2 -top-2 rounded-full border bg-card p-1 text-muted-foreground opacity-0 shadow-soft transition focus:opacity-100 group-hover:opacity-100 hover:text-foreground"
            >
              <Pencil className="h-3 w-3" />
            </button>
          </div>
        )
      )}
    </div>
  );
}
