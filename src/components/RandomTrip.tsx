import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { ChevronRight, Plane, Shuffle } from "lucide-react";
import { useStored, type Trip } from "../lib/store";
import { WoodBox } from "./WoodBox";

export function RandomTrip() {
  const [trips, , ready] = useStored<Trip[]>("trips", []);
  const [seed, setSeed] = useState(() => Math.random());

  if (!ready) return <div className="h-56 w-full rounded-2xl bg-card/50" />;

  if (trips.length === 0) {
    return (
      <WoodBox>
        <Link to="/trips" className="flex w-full items-center gap-4 p-6 text-muted-foreground">
          <Plane className="h-6 w-6" />
          <span className="flex-1">Még nincs utazás — add hozzá az elsőt.</span>
          <ChevronRight className="h-5 w-5" />
        </Link>
      </WoodBox>
    );
  }

  const trip = trips[Math.floor(seed * trips.length) % trips.length] ?? trips[0]!;
  const photos = trip.images.slice(0, 4);

  return (
    <WoodBox>
    <motion.article
      key={trip.id}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      className="w-full overflow-hidden p-5"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">Egy emlék</p>
          <h2 className="truncate text-2xl font-semibold tracking-tight text-foreground">{trip.title}</h2>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          {trips.length > 1 && (
            <button
              type="button"
              onClick={() => setSeed(Math.random())}
              aria-label="Másik utazás"
              className="rounded-full p-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground"
            >
              <Shuffle className="h-4 w-4" />
            </button>
          )}
          <Link to="/trips" search={{ trip: trip.id }} aria-label="Album megnyitása" className="rounded-full p-2 text-muted-foreground transition hover:bg-secondary hover:text-foreground">
            <ChevronRight className="h-5 w-5" />
          </Link>
        </div>
      </div>
      {photos.length > 0 ? (
        <div className="-mx-5 mt-4 flex gap-4 overflow-x-auto px-5 pb-3 pt-1">
          {photos.map((src, i) => (
            <div key={i} className="shrink-0 bg-paper p-2 pb-5 shadow-soft" style={{ rotate: `${i % 2 ? 1.5 : -1.5}deg` }}>
              <img src={src} alt={`${trip.title} – ${i + 1}. kép`} className="h-36 w-36 object-cover md:h-40 md:w-40" />
            </div>
          ))}
        </div>
      ) : (
        trip.text && <p className="mt-3 line-clamp-3 leading-relaxed text-foreground/80">{trip.text}</p>
      )}
    </motion.article>
    </WoodBox>
  );
}
