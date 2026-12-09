import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useRef, useState } from "react";
import { UtensilsCrossed, MapPin, Store, Music, Plus, X, ImagePlus } from "lucide-react";
import { PageIn } from "../components/TopNav";
import { useStored, uid, fileToDataUrl } from "../lib/store";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/favourites")({
  head: () => pageHead("Favourites", "Favourite foods, places, restaurants and music."),
  component: FavPage,
});

const CATS = [
  { id: "food", label: "Foods", icon: UtensilsCrossed },
  { id: "place", label: "Places", icon: MapPin },
  { id: "restaurant", label: "Restaurants", icon: Store },
  { id: "music", label: "Music", icon: Music },
] as const;
type Cat = (typeof CATS)[number]["id"];
type Fav = { id: string; cat: Cat; name: string; note: string; image?: string };

function FavPage() {
  const [cat, setCat] = useState<Cat>("food");
  const [favs, setFavs] = useStored<Fav[]>("favourites", []);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const list = favs.filter((f) => f.cat === cat);
  const current = CATS.find((c) => c.id === cat);

  const add = () => {
    if (!name.trim()) return;
    const f: Fav = { id: uid(), cat, name: name.trim(), note: note.trim() };
    if (image) f.image = image;
    setFavs((p) => [f, ...p]);
    setName("");
    setNote("");
    setImage(null);
  };

  return (
    <PageIn className="bg-fav">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-center text-5xl font-semibold tracking-tight">Favourites</h1>
        <p className="mt-2 text-center text-muted-foreground">The things we love, all in one place.</p>

        <div className="mx-auto mt-8 flex w-fit gap-1 rounded-full border bg-card p-1.5 shadow-nav">
          {CATS.map((c) => (
            <button key={c.id} onClick={() => setCat(c.id)} className="relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground data-[on=true]:text-primary-foreground" data-on={cat === c.id}>
              {cat === c.id && <motion.span layoutId="fav-cat" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              <c.icon className="relative h-4 w-4" />
              <span className="relative hidden sm:inline">{c.label}</span>
            </button>
          ))}
        </div>

        <div className="mx-auto mt-8 flex max-w-2xl flex-col gap-2 rounded-3xl border bg-card p-3 shadow-soft sm:flex-row">
          <button aria-label="Add picture" onClick={() => fileRef.current?.click()} className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary text-muted-foreground">
            {image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-4 w-4" />}
          </button>
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setImage(await fileToDataUrl(f, 600)); }} />
          <input value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder={`Add to ${current?.label ?? ""}…`} className="min-w-0 flex-1 rounded-xl bg-background px-3 py-2.5 outline-hidden" />
          <input value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => e.key === "Enter" && add()} placeholder="Why we love it" className="min-w-0 flex-1 rounded-xl bg-background px-3 py-2.5 outline-hidden" />
          <button aria-label="Add favourite" onClick={add} className="flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-primary-foreground transition hover:scale-105"><Plus className="h-4 w-4" /></button>
        </div>

        <motion.div layout className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {list.map((f) => (
              <motion.div
                layout
                key={f.id}
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9 }}
                whileHover={{ y: -6 }}
                transition={{ type: "spring", stiffness: 260, damping: 24 }}
                className="group relative overflow-hidden rounded-3xl border bg-card shadow-soft"
              >
                {f.image ? <img src={f.image} alt={f.name} className="aspect-[4/3] w-full object-cover" /> : (
                  <div className="flex aspect-[4/3] items-center justify-center bg-secondary">{current && <current.icon className="h-10 w-10 text-muted-foreground" />}</div>
                )}
                <div className="p-4">
                  <h3 className="truncate font-semibold">{f.name}</h3>
                  {f.note && <p className="mt-1 text-sm text-muted-foreground">{f.note}</p>}
                </div>
                <button aria-label="Remove favourite" onClick={() => setFavs((p) => p.filter((x) => x.id !== f.id))} className="absolute right-3 top-3 rounded-full bg-card p-1.5 opacity-0 shadow-nav transition group-hover:opacity-100"><X className="h-4 w-4" /></button>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
        {list.length === 0 && <p className="mt-10 text-center text-muted-foreground">Nothing here yet — add your first one above.</p>}
      </div>
    </PageIn>
  );
}
