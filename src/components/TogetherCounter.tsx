import { Button } from "./ui/button";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Settings, X } from "lucide-react";
import { useStored, parseLocal, toLocalInput, diffParts } from "../lib/store";
import { WoodBox } from "./WoodBox";

function SinceForm({ initial, onSave, max }: { initial: string | null; onSave: (v: string) => void; max: string }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const v = new FormData(e.currentTarget).get("since");
        if (typeof v === "string" && v) onSave(v.length === 16 ? `${v}:00` : v);
      }}
      className="flex flex-col gap-2 p-3"
    >
      <label htmlFor="since" className="text-xs font-medium text-muted-foreground">
        Mióta vagytok együtt?
      </label>
      <input
        id="since"
        name="since"
        type="datetime-local"
        step={1}
        required
        max={max}
        defaultValue={toLocalInput(initial)}
        className="rounded-lg border bg-background px-2 py-1.5 text-sm tabular-nums"
      />
      <Button type="submit" className="rounded-lg bg-primary py-1.5 text-sm font-medium text-primary-foreground">
        Mentés
      </Button>
    </form>
  );
}

export function TogetherCounter() {
  const [start, setStart, ready] = useStored<string | null>("together-since", null);
  const [now, setNow] = useState<Date | null>(null);
  const [detailed, setDetailed] = useState(true);
  const [settings, setSettings] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!ready || !now) return null;
  const max = toLocalInput(now.toISOString());
  const t = start ? diffParts(parseLocal(start), now) : null;
  const pad = (n: number) => String(n).padStart(2, "0");

  return (
    <>
      <div className="relative z-30 mx-auto w-fit">
        <WoodBox>
          {!t ? (
            <SinceForm initial={null} max={max} onSave={setStart} />
          ) : (
            <Button
              variant="ghost"
              type="button"
              onClick={() => setDetailed((d) => !d)}
              aria-expanded={detailed}
              aria-label={detailed ? "Óra, perc és másodperc elrejtése" : "Óra, perc és másodperc mutatása"}
              className="flex h-auto flex-col items-center px-6 py-4 text-center"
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
                    {t.hours}h {pad(t.minutes)}min {pad(t.seconds)}s
                  </motion.span>
                )}
              </AnimatePresence>
              <span className="font-hand text-2xl font-bold leading-none text-primary">Together</span>
            </Button>
          )}
        </WoodBox>
      </div>

      {t && (
        <Button
          type="button"
          variant="ghost" size="icon" onClick={() => setSettings(true)}
          aria-label="Beállítások"
          title="Beállítások"
          className="fixed bottom-4 right-4 z-40 rounded-full p-2 text-muted-foreground opacity-25 transition hover:bg-card/70 hover:opacity-100 focus-visible:opacity-100"
        >
          <Settings className="h-4 w-4" />
        </Button>
      )}

      <AnimatePresence>
        {settings && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSettings(false)}
          >
            <motion.div
              initial={{ y: 30, scale: 0.95, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 30, scale: 0.95, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-xs"
            >
              <WoodBox innerClassName="relative">
                <Button aria-label="Bezárás" onClick={() => setSettings(false)} className="absolute right-2 top-2 rounded-full p-1 text-muted-foreground hover:bg-secondary">
                  <X className="h-4 w-4" />
                </Button>
                <SinceForm
                  initial={start}
                  max={max}
                  onSave={(v) => {
                    setStart(v);
                    setSettings(false);
                  }}
                />
              </WoodBox>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
