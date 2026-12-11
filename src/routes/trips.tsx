import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Plus, X, ImagePlus, ChevronLeft, ChevronRight, Trash2 } from "lucide-react";
import { Button } from "../components/ui/button";
import { PageIn } from "../components/TopNav";
import { useStored, uid, fileToDataUrl } from "../lib/store";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/trips")({
  validateSearch: (search: Record<string, unknown>): { album?: string } => typeof search["album"] === "string" ? { album: search["album"] } : {},
  head: () => pageHead("Trips", "Our trips and experiences together."),
  component: TripsPage,
});

type Trip = { id: string; title: string; text: string; images: string[]; created: number };

function TripsPage() {
  const { album } = Route.useSearch();
  const [trips, setTrips] = useStored<Trip[]>("trips", []);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<{ trip: Trip; i: number } | null>(null);

  useEffect(() => { if (album && trips.length) { const el = document.getElementById(`album-${album}`); el?.scrollIntoView({ behavior: "smooth", block: "center" }); } }, [album, trips]);
  return (
    <PageIn className="bg-trips">
      <div className="mx-auto max-w-3xl">
        <div className="mb-10 flex items-end justify-between">
          <div>
            <h1 className="text-5xl font-semibold tracking-tight">Trips</h1>
          </div>
          <Button onClick={() => setOpen(true)} className="flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-medium text-primary-foreground shadow-nav">
            <Plus className="h-4 w-4" /> Utazás
          </Button>
        </div>

        {trips.length === 0 && (
          <div className="rounded-3xl border border-dashed bg-card/60 p-12 text-center text-muted-foreground">No trips yet — add your first experience.</div>
        )}

        <div className="space-y-10">
          {trips.map((t, idx) => (
            <motion.article
              id={`album-${t.id}`}
              key={t.id}
              initial={{ opacity: 0, y: 60 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ type: "spring", stiffness: 120, damping: 20, delay: idx < 3 ? idx * 0.05 : 0 }}
              className={`group scroll-mt-32 rounded-lg border bg-card p-6 shadow-soft ${album === t.id ? "ring-2 ring-primary" : ""}`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-2xl font-semibold tracking-tight">{t.title}</h2>
                  <p className="text-xs text-muted-foreground">{new Date(t.created).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}</p>
                </div>
                <Button aria-label="Delete trip" onClick={() => setTrips((p) => p.filter((x) => x.id !== t.id))} className="text-muted-foreground opacity-0 transition group-hover:opacity-100 hover:text-destructive">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
              {t.images.length > 0 && (
                <div className="-mx-6 mt-5 flex snap-x gap-4 overflow-x-auto px-6 pb-2">
                  {t.images.map((src, i) => (
                    <Button
                      key={i}
                      variant="ghost"
                      onClick={() => setView({ trip: t, i })}
                      className="h-auto shrink-0 snap-start bg-card p-2 pb-6 shadow-soft transition-transform hover:-translate-y-1"
                      style={{ rotate: i % 2 ? 1 : -1 }}
                    >
                      <img src={src} alt={`${t.title} photo ${i + 1}`} loading="lazy" className="h-44 w-44 object-cover" />
                    </Button>
                  ))}
                </div>
              )}
              {t.text && <p className="mt-4 leading-relaxed text-foreground/80">{t.text}</p>}
            </motion.article>
          ))}
        </div>
      </div>

      <AnimatePresence>{open && <AddTrip onClose={() => setOpen(false)} onSave={(t) => { setTrips((p) => [t, ...p]); setOpen(false); }} />}</AnimatePresence>

      <AnimatePresence>
        {view && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/80 p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setView(null)}>
            <Button aria-label="Previous photo" onClick={(e) => { e.stopPropagation(); setView({ ...view, i: (view.i - 1 + view.trip.images.length) % view.trip.images.length }); }} className="absolute left-6 rounded-full bg-card p-3"><ChevronLeft className="h-5 w-5" /></Button>
            <AnimatePresence mode="wait">
              <motion.div key={view.i} initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.94 }} transition={{ type: "spring", stiffness: 300, damping: 28 }} onClick={(e) => e.stopPropagation()} className="bg-card p-4 pb-14">
                <img src={view.trip.images[view.i]} alt={view.trip.title} className="max-h-[70vh] max-w-[80vw] object-contain" />
                <p className="mt-4 text-center font-hand text-3xl">{view.trip.title}</p>
              </motion.div>
            </AnimatePresence>
            <Button aria-label="Next photo" onClick={(e) => { e.stopPropagation(); setView({ ...view, i: (view.i + 1) % view.trip.images.length }); }} className="absolute right-6 rounded-full bg-card p-3"><ChevronRight className="h-5 w-5" /></Button>
          </motion.div>
        )}
      </AnimatePresence>
    </PageIn>
  );
}

function AddTrip({ onClose, onSave }: { onClose: () => void; onSave: (t: Trip) => void }) {
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [images, setImages] = useState<string[]>([]);
  const fileRef = useRef<HTMLInputElement>(null);
  const add = async (files: FileList | null) => {
    if (!files) return;
    for (const f of Array.from(files).filter((x) => x.type.startsWith("image/"))) {
      const src = await fileToDataUrl(f, 1000);
      setImages((p) => [...p, src]);
    }
  };
  return (
    <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-4" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div initial={{ y: 60, opacity: 0, scale: 0.95 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 60, opacity: 0, scale: 0.95 }} transition={{ type: "spring", stiffness: 300, damping: 28 }} onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-3xl bg-card p-6 shadow-soft">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold">Új esemény</h2>
          <Button aria-label="Close" onClick={onClose} className="rounded-full p-1.5 hover:bg-secondary"><X className="h-5 w-5" /></Button>
        </div>
        <input autoFocus value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Title" className="mb-3 w-full rounded-xl border bg-background px-3 py-2.5 outline-hidden focus:ring-2 focus:ring-ring" />
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => { e.preventDefault(); void add(e.dataTransfer.files); }}
          className="mb-3 flex flex-wrap gap-2 rounded-2xl border border-dashed p-3"
        >
          {images.map((src, i) => (
            <motion.div key={i} layout initial={{ scale: 0 }} animate={{ scale: 1 }} className="relative">
              <img src={src} alt="" className="h-16 w-16 rounded-lg object-cover" />
              <Button aria-label="Remove photo" onClick={() => setImages((p) => p.filter((_, j) => j !== i))} className="absolute -right-1.5 -top-1.5 rounded-full border bg-card p-0.5"><X className="h-3 w-3" /></Button>
            </motion.div>
          ))}
          <Button onClick={() => fileRef.current?.click()} className="flex h-16 flex-1 items-center justify-center gap-2 rounded-lg text-sm text-muted-foreground hover:bg-secondary">
            <ImagePlus className="h-4 w-4" /> Drop or choose photos
          </Button>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => void add(e.target.files)} />
        </div>
        <textarea value={text} onChange={(e) => setText(e.target.value)} placeholder="A short story about it…" rows={3} className="mb-4 w-full resize-none rounded-xl border bg-background px-3 py-2.5 outline-hidden focus:ring-2 focus:ring-ring" />
        <Button disabled={!title.trim()} onClick={() => onSave({ id: uid(), title: title.trim(), text: text.trim(), images, created: Date.now() })} className="w-full rounded-xl bg-primary py-3 font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-40">
          Save experience
        </Button>
      </motion.div>
    </motion.div>
  );
}
