import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useRef, useState } from "react";
import { UtensilsCrossed, MapPin, Store, Music, Plus, X, ImagePlus, Tag, ExternalLink, Pencil, Trash2 } from "lucide-react";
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
type Side = "hanka" | "beni";
type Cat = string;
type Fav = { id: string; cat: Cat; name: string; note: string; image?: string; spotifyUrl?: string; side?: Side };
type CustomTopic = { id: string; label: string; emoji?: string; split?: boolean };
type TopicEdit = CustomTopic & { builtin?: boolean };

function FavPage() {
  const [cat, setCat] = useState<Cat>("food");
  const [favs, setFavs] = useStored<Fav[]>("favourites", []);
  const [customTopics, setCustomTopics] = useStored<CustomTopic[]>("favourite-topics", []);
  const [builtinOverrides, setBuiltinOverrides] = useStored<CustomTopic[]>("favourite-builtin-topic-settings", []);
  const [hiddenBuiltins, setHiddenBuiltins] = useStored<string[]>("favourite-hidden-builtins", []);
  const [name, setName] = useState("");
  const [note, setNote] = useState("");
  const [image, setImage] = useState<string | null>(null);
  const [spotifyUrl, setSpotifyUrl] = useState("");
  const [spotifyBusy, setSpotifyBusy] = useState(false);
  const [spotifyError, setSpotifyError] = useState("");
  const [topicName, setTopicName] = useState("");
  const [topicEmoji, setTopicEmoji] = useState("");
  const [topicSplit, setTopicSplit] = useState(false);
  const [side, setSide] = useState<Side>("hanka");
  const [editingTopic, setEditingTopic] = useState<TopicEdit | null>(null);
  const [editLabel, setEditLabel] = useState("");
  const [editEmoji, setEditEmoji] = useState("");
  const [editSplit, setEditSplit] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const cats = [
    ...CATS.filter((topic) => !hiddenBuiltins.includes(topic.id)).map((topic) => ({ ...topic, ...builtinOverrides.find((saved) => saved.id === topic.id) })),
    ...customTopics.map((topic) => ({ ...topic, icon: Tag })),
  ];
  const list = favs.filter((f) => f.cat === cat);
  const current = cats.find((c) => c.id === cat);
  const currentTopic = cats.find((topic) => topic.id === cat) as CustomTopic | undefined;

  const add = async () => {
    if (cat === "music") {
      let url: URL;
      try {
        url = new URL(spotifyUrl.trim());
        if (url.protocol !== "https:" || !(/(^|\.)spotify\.com$/.test(url.hostname) || url.hostname === "spotify.link")) throw new Error("host");
      } catch {
        setSpotifyError("Adj meg egy érvényes Spotify-linket.");
        return;
      }
      setSpotifyBusy(true);
      setSpotifyError("");
      try {
        const response = await fetch(`https://open.spotify.com/oembed?url=${encodeURIComponent(url.toString())}`);
        if (!response.ok) throw new Error("preview");
        const preview = (await response.json()) as { title?: string; author_name?: string; thumbnail_url?: string };
        const fav: Fav = { id: uid(), cat, name: name.trim() || preview.title || "Spotify szám", note: note.trim() || preview.author_name || "", spotifyUrl: url.toString() };
        if (preview.thumbnail_url) fav.image = preview.thumbnail_url;
        setFavs((previous) => [fav, ...previous]);
        setName(""); setNote(""); setSpotifyUrl(""); setImage(null);
      } catch {
        setSpotifyError("Nem sikerült lekérni a Spotify borítóját. Ellenőrizd a linket, majd próbáld újra.");
      } finally {
        setSpotifyBusy(false);
      }
      return;
    }
    if (!name.trim()) return;
    const fav: Fav = { id: uid(), cat, name: name.trim(), note: note.trim(), ...(image ? { image } : {}), ...(currentTopic?.split ? { side } : {}) };
    setFavs((previous) => [fav, ...previous]);
    setName(""); setNote(""); setImage(null);
  };

  const addTopic = () => {
    const label = topicName.trim();
    if (!label || cats.some((topic) => topic.label.toLocaleLowerCase() === label.toLocaleLowerCase())) return;
    const topic: CustomTopic = { id: `topic-${uid()}`, label, split: topicSplit, ...(topicEmoji.trim() ? { emoji: topicEmoji.trim().slice(0, 4) } : {}) };
    setCustomTopics((previous) => [...previous, topic]);
    setCat(topic.id);
    setTopicName(""); setTopicEmoji(""); setTopicSplit(false);
  };

  const beginEdit = (topic: TopicEdit) => {
    setEditingTopic(topic); setEditLabel(topic.label); setEditEmoji(topic.emoji ?? ""); setEditSplit(Boolean(topic.split));
  };
  const saveTopic = () => {
    if (!editingTopic || !editLabel.trim()) return;
    if (cats.some((topic) => topic.id !== editingTopic.id && topic.label.toLocaleLowerCase() === editLabel.trim().toLocaleLowerCase())) return;
    const updated = { id: editingTopic.id, label: editLabel.trim(), emoji: editEmoji.trim().slice(0, 4), split: editSplit };
    if (editingTopic.builtin) setBuiltinOverrides((previous) => [...previous.filter((topic) => topic.id !== editingTopic.id), updated]);
    else setCustomTopics((previous) => previous.map((topic) => topic.id === editingTopic.id ? updated : topic));
    setEditingTopic(null);
  };
  const deleteTopic = () => {
    if (!editingTopic) return;
    if (editingTopic.builtin) setHiddenBuiltins((previous) => [...new Set([...previous, editingTopic.id])]);
    else setCustomTopics((previous) => previous.filter((topic) => topic.id !== editingTopic.id));
    setFavs((previous) => previous.filter((fav) => fav.cat !== editingTopic.id));
    if (cat === editingTopic.id) setCat(cats.find((topic) => topic.id !== editingTopic.id)?.id ?? "");
    setEditingTopic(null);
  };

  const renderFav = (fav: Fav) => (
    <motion.div layout key={fav.id} initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }} whileHover={{ y: -6 }} transition={{ type: "spring", stiffness: 260, damping: 24 }} className="group relative overflow-hidden rounded-3xl border bg-card/95 shadow-soft backdrop-blur-sm">
      {fav.cat === "music" && fav.spotifyUrl ? <a href={fav.spotifyUrl} target="_blank" rel="noreferrer" className="block bg-[#171717] p-4 text-white transition hover:bg-[#242424]">
        {fav.image ? <img src={fav.image} alt={`${fav.name} album borítója`} className="mx-auto aspect-square w-full max-w-[240px] rounded-xl object-cover shadow-xl" /> : <div className="mx-auto flex aspect-square w-full max-w-[240px] items-center justify-center rounded-xl bg-[#292929]"><Music className="h-16 w-16 text-[#1ed760]" /></div>}
        <div className="mt-4 flex items-center justify-between gap-2"><div className="min-w-0"><h3 className="truncate font-semibold">{fav.name}</h3><p className="mt-1 truncate text-xs text-white/60">{fav.note || "Spotify · megnyitás"}</p></div><ExternalLink className="h-4 w-4 shrink-0 text-[#1ed760]" /></div>
        <div className="mt-4 h-1 rounded-full bg-white/25"><div className="h-full w-1/3 rounded-full bg-white/80" /></div>
      </a> : fav.image ? <img src={fav.image} alt={fav.name} className="aspect-[4/3] w-full object-cover" /> : <div className="flex aspect-[4/3] items-center justify-center bg-secondary">{currentTopic?.emoji ? <span className="text-5xl">{currentTopic.emoji}</span> : current && <current.icon className="h-10 w-10 text-muted-foreground" />}</div>}
      {fav.cat !== "music" && <div className="p-4"><h3 className="truncate font-semibold">{fav.name}</h3>{fav.note && <p className="mt-1 text-sm text-muted-foreground">{fav.note}</p>}</div>}
      {currentTopic?.split && <span className="absolute left-3 top-3 rounded-full bg-card/95 px-2.5 py-1 text-xs font-medium shadow">{fav.side === "beni" ? "Beni" : "Hanka"}</span>}
      <button aria-label="Kedvenc törlése" onClick={() => setFavs((previous) => previous.filter((item) => item.id !== fav.id))} className="absolute right-3 top-3 rounded-full bg-card p-1.5 opacity-0 shadow-nav transition group-hover:opacity-100"><X className="h-4 w-4" /></button>
    </motion.div>
  );

  return (
    <PageIn className="bg-fav">
      <div className="mx-auto max-w-5xl">
        <h1 className="text-center text-5xl font-semibold tracking-tight">Favourites</h1>


        <div className="mx-auto mt-8 flex w-fit max-w-full flex-wrap justify-center gap-1 rounded-full border bg-card/90 p-1.5 shadow-nav backdrop-blur-sm">
          {cats.map((topic) => <div key={topic.id} className="flex items-center">
            <button onClick={() => setCat(topic.id)} className="relative flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground data-[on=true]:text-primary-foreground" data-on={cat === topic.id}>
              {cat === topic.id && <motion.span layoutId="fav-cat" className="absolute inset-0 rounded-full bg-primary" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
              {"emoji" in topic && topic.emoji ? <span className="relative text-base">{topic.emoji}</span> : <topic.icon className="relative h-4 w-4" />}
              <span className="relative hidden sm:inline">{topic.label}</span>
            </button>
            {(CATS.some((builtin) => builtin.id === topic.id) || customTopics.some((custom) => custom.id === topic.id)) && cat === topic.id && <button aria-label="T\u00e9ma szerkeszt\u00e9se" title="T\u00e9ma szerkeszt\u00e9se" onClick={() => beginEdit({ ...topic, builtin: CATS.some((builtin) => builtin.id === topic.id) })} className="mr-1 rounded-full p-1.5 text-primary hover:bg-primary/10"><Pencil className="h-3.5 w-3.5" /></button>}
          </div>)}
        </div>

        <form onSubmit={(event) => { event.preventDefault(); addTopic(); }} className="mx-auto mt-3 flex max-w-xl flex-wrap items-center justify-center gap-2 rounded-2xl border bg-card/90 p-3 shadow-soft backdrop-blur-sm">
          <input value={topicName} onChange={(event) => setTopicName(event.target.value)} placeholder="Új téma" className="min-w-36 flex-1 rounded-xl border bg-background px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-ring" />
          <input aria-label="Téma emojija" value={topicEmoji} onChange={(event) => setTopicEmoji(event.target.value)} maxLength={4} placeholder={String.fromCodePoint(0x2728)} className="w-14 rounded-xl border bg-background px-2 py-2 text-center" />
          <label className="flex items-center gap-2 rounded-xl border bg-background px-3 py-2 text-sm"><input type="checkbox" checked={topicSplit} onChange={(event) => setTopicSplit(event.target.checked)} className="accent-primary" /> Osztott lista</label>
          <button type="submit" disabled={!topicName.trim()} className="flex items-center gap-1 rounded-xl border bg-background px-3 py-2 text-sm text-primary disabled:opacity-40"><Plus className="h-4 w-4" /> Téma</button>
        </form>

        <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-2 rounded-3xl border bg-card/95 p-3 shadow-soft backdrop-blur-sm sm:flex-row">
          {cat !== "music" && <button type="button" aria-label="Kép hozzáadása" onClick={() => fileRef.current?.click()} className="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-secondary text-muted-foreground">{image ? <img src={image} alt="" className="h-full w-full object-cover" /> : <ImagePlus className="h-4 w-4" />}</button>}
          <input ref={fileRef} type="file" accept="image/*" hidden onChange={async (event) => { const file = event.target.files?.[0]; if (file) setImage(await fileToDataUrl(file, 600)); }} />
          {cat === "music" ? <input value={spotifyUrl} onChange={(event) => setSpotifyUrl(event.target.value)} placeholder="Spotify-link" className="min-w-0 flex-1 rounded-xl bg-background px-3 py-2.5 outline-hidden" /> : <input value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && void add()} placeholder={`${current?.label ?? ""} hozzáadása…`} className="min-w-0 flex-1 rounded-xl bg-background px-3 py-2.5 outline-hidden" />}
          {currentTopic?.split && <select aria-label="Kihez kerüljön" value={side} onChange={(event) => setSide(event.target.value as Side)} className="rounded-xl bg-background px-3 py-2.5 outline-hidden"><option value="hanka">Hanka oldalára</option><option value="beni">Beni oldalára</option></select>}
          <input value={note} onChange={(event) => setNote(event.target.value)} onKeyDown={(event) => event.key === "Enter" && void add()} placeholder="Megjegyzés" className="min-w-0 flex-1 rounded-xl bg-background px-3 py-2.5 outline-hidden" />
          <button type="button" disabled={spotifyBusy} aria-label="Kedvenc hozzáadása" onClick={() => void add()} className="flex h-11 items-center justify-center rounded-xl bg-primary px-4 text-primary-foreground transition hover:scale-105 disabled:opacity-50"><Plus className="h-4 w-4" /></button>
        </div>
        {spotifyError && <p role="alert" className="mx-auto mt-2 max-w-3xl text-sm text-destructive">{spotifyError}</p>}

        {currentTopic?.split ? <div className="mt-10 grid gap-6 md:grid-cols-2">
          {([{ key: "hanka", label: "Hanka:" }, { key: "beni", label: "Beni:" }] as const).map((person) => {
            const personList = list.filter((fav) => (fav.side ?? "hanka") === person.key);
            return <section key={person.key} className="min-h-48 rounded-3xl border bg-card/75 p-4 shadow-soft backdrop-blur-sm"><h2 className="mb-4 text-center font-hand text-3xl font-bold text-primary">{person.label}</h2><div className="grid gap-4 sm:grid-cols-2">{personList.map(renderFav)}</div>{!personList.length && <p className="text-center text-sm text-muted-foreground">Még nincs itt kedvenc.</p>}</section>;
          })}
        </div> : <motion.div layout className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3"><AnimatePresence mode="popLayout">{list.map(renderFav)}</AnimatePresence></motion.div>}
        {list.length === 0 && !currentTopic?.split && <p className="mt-10 text-center text-muted-foreground">Még nincs itt kedvenc — adj hozzá egyet.</p>}
      </div>

      {editingTopic && <div className="fixed inset-0 z-[60] flex items-center justify-center bg-foreground/30 p-4" onClick={() => setEditingTopic(null)}><form onSubmit={(event) => { event.preventDefault(); saveTopic(); }} onClick={(event) => event.stopPropagation()} className="w-full max-w-md space-y-4 rounded-3xl border bg-card p-5 shadow-soft">
        <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Téma szerkesztése</h2><button type="button" aria-label="Bezárás" onClick={() => setEditingTopic(null)} className="rounded-full p-2 hover:bg-secondary"><X className="h-4 w-4" /></button></div>
        <label className="block text-sm">Téma neve<input value={editLabel} onChange={(event) => setEditLabel(event.target.value)} className="mt-1 w-full rounded-xl border bg-background px-3 py-2" /></label>
        <label className="block text-sm">Ikon / emoji<input value={editEmoji} onChange={(event) => setEditEmoji(event.target.value)} maxLength={4} placeholder={String.fromCodePoint(0x2728)} className="mt-1 w-full rounded-xl border bg-background px-3 py-2" /></label>
        <label className="flex items-center gap-2 rounded-xl border p-3 text-sm"><input type="checkbox" checked={editSplit} onChange={(event) => setEditSplit(event.target.checked)} className="accent-primary" /> Osztott lista Hanka és Beni között</label>
        <div className="flex gap-2"><button type="button" onClick={deleteTopic} className="flex items-center gap-2 rounded-xl border border-destructive/30 px-3 py-2 text-sm text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /> Törlés</button><button type="submit" disabled={!editLabel.trim()} className="ml-auto rounded-xl bg-primary px-4 py-2 text-sm text-primary-foreground disabled:opacity-40">Mentés</button></div>
      </form></div>}
    </PageIn>
  );
}
