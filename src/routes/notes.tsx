import { createFileRoute } from "@tanstack/react-router";
import { motion, AnimatePresence } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Type, Pencil, ImagePlus, Eraser, ChevronRight, Upload, Trash2 } from "lucide-react";
import { PageIn } from "../components/TopNav";
import { Polaroid, type Photo } from "../components/Polaroid";
import { useStored, uid, fileToDataUrl } from "../lib/store";
import { pageHead } from "../lib/head";

export const Route = createFileRoute("/notes")({
  head: () => pageHead("NotesforU", "A sheet of paper to write, draw and pin photos on."),
  component: NotesPage,
});

type Mode = "write" | "draw" | "image";
const W = 820;
const H = 1100;

function NotesPage() {
  const [mode, setMode] = useState<Mode>("write");
  const [panel, setPanel] = useState(true);
  const [text, setText, ready] = useStored("notes-text", "");
  const [drawing, setDrawing, drawReady] = useStored<string>("notes-drawing", "");
  const [photos, setPhotos] = useStored<Photo[]>("notes-photos", []);
  const [erase, setErase] = useState(false);
  const [dropOpen, setDropOpen] = useState(false);
  const [over, setOver] = useState(false);
  const textRef = useRef<HTMLTextAreaElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const drawingNow = useRef(false);

  // Start writing as soon as the user types anywhere.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.tagName === "INPUT" || t.tagName === "TEXTAREA") return;
      if (e.key.length === 1 && !e.metaKey && !e.ctrlKey) {
        setMode("write");
        setDropOpen(false);
        textRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    if (!drawReady || !drawing) return;
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    const img = new Image();
    img.onload = () => ctx.drawImage(img, 0, 0);
    img.src = drawing;
    // load once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [drawReady]);

  const pos = (e: React.PointerEvent) => {
    const c = canvasRef.current!;
    const b = c.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * W, y: ((e.clientY - b.top) / b.height) * H };
  };
  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const ctx = canvasRef.current?.getContext("2d");
    if (!ctx) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drawingNow.current = true;
    const p = pos(e);
    ctx.globalCompositeOperation = erase ? "destination-out" : "source-over";
    ctx.lineWidth = erase ? 24 : 3;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.strokeStyle = "#1f2230";
    ctx.beginPath();
    ctx.moveTo(p.x, p.y);
  };
  const move = (e: React.PointerEvent) => {
    if (!drawingNow.current) return;
    const ctx = canvasRef.current?.getContext("2d");
    const p = pos(e);
    ctx?.lineTo(p.x, p.y);
    ctx?.stroke();
  };
  const up = () => {
    if (!drawingNow.current) return;
    drawingNow.current = false;
    setDrawing(canvasRef.current?.toDataURL() ?? "");
  };

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    const list = Array.from(files).filter((f) => f.type.startsWith("image/"));
    for (const f of list) {
      const src = await fileToDataUrl(f, 600);
      setPhotos((p) => [...p, { id: uid(), src, x: 120 + Math.random() * 400, y: 120 + Math.random() * 500, r: Math.random() * 16 - 8 }]);
    }
    setDropOpen(false);
  };

  const choose = (m: Mode) => {
    setMode(m);
    setDropOpen(m === "image");
    if (m === "write") setTimeout(() => textRef.current?.focus(), 50);
  };

  const tools = [
    { m: "write" as const, icon: Type, label: "Write" },
    { m: "draw" as const, icon: Pencil, label: "Draw" },
    { m: "image" as const, icon: ImagePlus, label: "Add photo" },
  ];

  return (
    <PageIn className="bg-notes">
      {/* Slide-out tool panel */}
      <motion.aside
        animate={{ x: panel ? 0 : -76 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        className="fixed left-4 top-1/2 z-40 -translate-y-1/2"
      >
        <div className="flex items-center">
          <div className="flex flex-col gap-1 rounded-3xl border bg-card p-1.5 shadow-nav">
            {tools.map((t) => (
              <button
                key={t.m}
                aria-label={t.label}
                title={t.label}
                onClick={() => choose(t.m)}
                className="relative flex h-12 w-12 items-center justify-center rounded-2xl text-muted-foreground transition-colors hover:text-foreground data-[on=true]:text-primary-foreground"
                data-on={mode === t.m}
              >
                {mode === t.m && <motion.span layoutId="tool" className="absolute inset-0 rounded-2xl bg-primary" transition={{ type: "spring", stiffness: 400, damping: 30 }} />}
                <t.icon className="relative h-5 w-5" />
              </button>
            ))}
            <AnimatePresence>
              {mode === "draw" && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="flex flex-col gap-1 overflow-hidden border-t pt-1">
                  <button aria-label="Eraser" title="Eraser" onClick={() => setErase((v) => !v)} className={`flex h-10 w-12 items-center justify-center rounded-xl ${erase ? "bg-secondary text-foreground" : "text-muted-foreground"}`}>
                    <Eraser className="h-4 w-4" />
                  </button>
                  <button aria-label="Clear drawing" title="Clear drawing" onClick={() => { const c = canvasRef.current; c?.getContext("2d")?.clearRect(0, 0, W, H); setDrawing(""); }} className="flex h-10 w-12 items-center justify-center rounded-xl text-muted-foreground hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button aria-label={panel ? "Hide tools" : "Show tools"} onClick={() => setPanel((v) => !v)} className="ml-1 rounded-r-xl border bg-card px-1 py-4 shadow-nav">
            <motion.span animate={{ rotate: panel ? 180 : 0 }} className="block"><ChevronRight className="h-4 w-4" /></motion.span>
          </button>
        </div>
      </motion.aside>

      <motion.div
        ref={paperRef}
        initial={{ rotate: -1.5, y: 40, opacity: 0 }}
        animate={{ rotate: 0, y: 0, opacity: 1 }}
        transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.1 }}
        className="relative mx-auto overflow-hidden bg-paper shadow-soft"
        style={{ width: "min(820px, 100%)", aspectRatio: `${W} / ${H}` }}
      >
        <textarea
          ref={textRef}
          value={ready ? text : ""}
          onChange={(e) => setText(e.target.value)}
          onFocus={() => setMode("write")}
          placeholder="Start typing…"
          className="absolute inset-0 h-full w-full resize-none bg-transparent p-14 font-hand text-3xl leading-[2.5rem] text-foreground outline-hidden placeholder:text-muted-foreground/50"
          style={{ pointerEvents: mode === "write" ? "auto" : "none" }}
        />
        <canvas
          ref={canvasRef}
          width={W}
          height={H}
          onPointerDown={down}
          onPointerMove={move}
          onPointerUp={up}
          className="absolute inset-0 h-full w-full touch-none"
          style={{ pointerEvents: mode === "draw" ? "auto" : "none", cursor: mode === "draw" ? "crosshair" : "default" }}
        />
        {photos.map((p) => (
          <Polaroid
            key={p.id}
            photo={p}
            constraints={paperRef}
            onChange={(n) => setPhotos((all) => all.map((x) => (x.id === n.id ? n : x)))}
            onRemove={() => setPhotos((all) => all.filter((x) => x.id !== p.id))}
          />
        ))}
      </motion.div>

      <AnimatePresence>
        {dropOpen && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDropOpen(false)}>
            <motion.div
              initial={{ y: 60, scale: 0.92, opacity: 0 }}
              animate={{ y: 0, scale: 1, opacity: 1 }}
              exit={{ y: 60, scale: 0.92, opacity: 0 }}
              transition={{ type: "spring", stiffness: 300, damping: 26 }}
              onClick={(e) => { e.stopPropagation(); fileRef.current?.click(); }}
              onDragOver={(e) => { e.preventDefault(); setOver(true); }}
              onDragLeave={() => setOver(false)}
              onDrop={(e) => { e.preventDefault(); setOver(false); void addFiles(e.dataTransfer.files); }}
              className={`flex h-72 w-full max-w-lg cursor-pointer flex-col items-center justify-center rounded-3xl border-2 border-dashed bg-card shadow-soft transition-colors ${over ? "border-primary bg-secondary" : "border-border"}`}
            >
              <motion.div animate={{ y: over ? -8 : 0, scale: over ? 1.1 : 1 }}><Upload className="h-10 w-10 text-muted-foreground" /></motion.div>
              <p className="mt-4 text-lg font-semibold">Drag your photo here</p>
              <p className="text-sm text-muted-foreground">or click to choose</p>
              <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={(e) => void addFiles(e.target.files)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageIn>
  );
}
