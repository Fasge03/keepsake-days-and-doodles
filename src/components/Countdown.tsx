import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Pencil, X } from "lucide-react";
import { useStored, parseLocal, toLocalInput, diffParts } from "../lib/store";
import { Button } from "./ui/button";
import { WoodBox } from "./WoodBox";

type Target = { at: string; label: string };
type CountdownProps = { storageKey?: string; fixedLabel?: string; completionLabel?: string; showSeconds?: boolean };

export function Countdown({ storageKey = "countdown-target", fixedLabel, completionLabel, showSeconds = true }: CountdownProps) {
  const [target, setTarget, ready] = useStored<Target | null>(storageKey, null);
  const [now, setNow] = useState<Date | null>(null);
  const [editing, setEditing] = useState(false);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  if (!ready || !now) return <div className="h-28" />;

  const showForm = editing || !target;
  const t = target ? diffParts(now, parseLocal(target.at)) : null;
  const parts = t
    ? ([
        [t.years * 12 + t.months, "m"],
        [t.days, "d"],
        [t.hours, "h"],
        [t.minutes, "m"],
        ...(showSeconds ? [[t.seconds, "s"] as const] : []),
      ] as const)
    : [];
  const displayLabel = t?.done ? completionLabel ?? fixedLabel ?? target?.label ?? "T" : fixedLabel ?? target?.label ?? "T";

  return (
    <div className="mx-auto mb-8 w-full max-w-xl">
      <WoodBox innerClassName="relative">
        <AnimatePresence mode="wait" initial={false}>
          {showForm ? (
            <motion.form
              key="form"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onSubmit={(event) => {
                event.preventDefault();
                const form = new FormData(event.currentTarget);
                const at = String(form.get("at") ?? "");
                const label = fixedLabel ?? String(form.get("label") ?? "").trim();
                if (!at || !label) return;
                setTarget({ at: at.length === 16 ? `${at}:00` : at, label });
                setEditing(false);
              }}
              className="flex flex-col gap-3 p-5"
            >
              <p className="text-sm font-medium text-muted-foreground">Visszaszámláló beállítása</p>
              <div className="flex flex-col gap-2 sm:flex-row">
                {!fixedLabel && (
                  <label className="sr-only" htmlFor={`${storageKey}-label`}>
                    Mire várunk?
                  </label>
                )}
                {!fixedLabel && (
                  <input
                    id={`${storageKey}-label`}
                    name="label"
                    required
                    defaultValue={target?.label ?? ""}
                    placeholder="Mire várunk?"
                    className="min-w-0 flex-1 rounded-xl border border-primary/20 bg-background px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-ring"
                  />
                )}
                <label className="sr-only" htmlFor={`${storageKey}-at`}>
                  Dátum és idő, óra, perc, másodperc
                </label>
                <input
                  id={`${storageKey}-at`}
                  name="at"
                  type="datetime-local"
                  step={showSeconds ? 1 : 60}
                  required
                  defaultValue={toLocalInput(target?.at)}
                  className="min-w-0 flex-1 rounded-xl border border-primary/20 bg-background px-3 py-2 text-sm tabular-nums outline-hidden focus:ring-2 focus:ring-ring"
                />
              </div>
              <div className="flex gap-2">
                <Button type="submit" className="flex-1 rounded-xl bg-primary py-2 text-sm font-medium text-primary-foreground">
                  Mentés
                </Button>
                {target && (
                  <Button type="button" onClick={() => setEditing(false)} aria-label="Mégse" className="rounded-xl border px-3 text-muted-foreground">
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </motion.form>
          ) : (
            <motion.div key="view" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex flex-col items-center gap-1 px-6 py-5 text-center">
              {t?.done ? (
                <p className="font-hand text-3xl font-bold text-primary">{displayLabel}</p>
              ) : (
                <>
                  <p className="text-balance text-2xl font-semibold tabular-nums tracking-tight text-foreground md:text-3xl">
                    ({parts.map(([value, unit]) => `${value}${unit}`).join(" ")})
                  </p>
                  <p className="font-hand text-3xl font-bold text-primary">Múlva {displayLabel}</p>
                </>
              )}
              <Button
                type="button"
                onClick={() => setEditing(true)}
                aria-label="Visszaszámláló beállításai"
                className="absolute bottom-2 right-2 rounded-full border border-primary/30 bg-primary/10 p-2 text-primary opacity-100 shadow-sm transition hover:bg-primary/20 focus-visible:ring-2 focus-visible:ring-primary"
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </WoodBox>
    </div>
  );
}
