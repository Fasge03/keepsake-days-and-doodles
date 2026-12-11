import { motion, useMotionValue } from "motion/react";
import { Ellipsis, RotateCw, Trash2 } from "lucide-react";
import { useRef, useState } from "react";

export type Photo = { id: string; src: string; x: number; y: number; r: number; width?: number; caption?: string };

export function Polaroid({ photo, onChange, onRemove, constraints }: { photo: Photo; onChange: (p: Photo) => void; onRemove: () => void; constraints: React.RefObject<HTMLDivElement | null> }) {
  const x = useMotionValue(photo.x), y = useMotionValue(photo.y), rotate = useMotionValue(photo.r);
  const ref = useRef<HTMLDivElement>(null);
  const [menu, setMenu] = useState(false);
  const startRotate = (e: React.PointerEvent) => {
    e.stopPropagation(); e.preventDefault(); const el = ref.current; if (!el) return;
    const b = el.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const a0 = Math.atan2(e.clientY - cy, e.clientX - cx), r0 = rotate.get();
    const move = (ev: PointerEvent) => rotate.set(r0 + ((Math.atan2(ev.clientY - cy, ev.clientX - cx) - a0) * 180) / Math.PI);
    const up = () => { window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up); onChange({ ...photo, x: x.get(), y: y.get(), r: rotate.get() }); };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  };
  return <motion.div ref={ref} drag dragMomentum={false} dragConstraints={constraints} dragElastic={0.05} style={{ x, y, rotate, width: photo.width ?? 192 }} initial={{ scale: 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} whileHover={{ scale: 1.03 }} whileDrag={{ scale: 1.08, zIndex: 30, boxShadow: "0 30px 60px -20px rgba(0,0,0,0.35)" }} transition={{ type: "spring", stiffness: 300, damping: 22 }} onDragEnd={() => onChange({ ...photo, x: x.get(), y: y.get(), r: rotate.get() })} className="group absolute left-0 top-0 z-10 box-border cursor-grab touch-none bg-card p-3 pb-14 shadow-soft active:cursor-grabbing">
    <img src={photo.src} alt="Jegyzetfotó" draggable={false} className="block h-auto w-full select-none object-contain" />
    <textarea aria-label="Kép alatti felirat" value={photo.caption ?? ""} placeholder="Írj ide..." onPointerDown={(e) => e.stopPropagation()} onChange={(e) => onChange({ ...photo, caption: e.target.value })} className="absolute bottom-1 left-3 right-3 z-20 h-10 w-[calc(100%-24px)] resize-none bg-transparent text-center font-hand text-lg text-foreground outline-none placeholder:text-muted-foreground/60" />
    <button aria-label="Forgatás" onPointerDown={startRotate} className="absolute -right-3 -top-3 z-30 cursor-alias rounded-full border bg-card p-1 opacity-0 shadow-nav transition group-hover:opacity-100 focus:opacity-100"><RotateCw className="h-3.5 w-3.5" /></button>
    <div className="absolute -left-3 -top-3 z-30">
      <button aria-label="További képbeállítások" onPointerDown={(e) => e.stopPropagation()} onClick={() => setMenu(!menu)} className="rounded-full border bg-card p-1 shadow-nav"><Ellipsis className="h-4 w-4" /></button>
      {menu && <div onPointerDown={(e) => e.stopPropagation()} className="absolute left-0 top-8 z-40 w-48 rounded-xl border bg-popover p-3 text-popover-foreground shadow-nav">
        <label className="block text-xs">Méret <input aria-label="Kép mérete" type="range" min={120} max={560} step={8} value={photo.width ?? 192} onChange={(e) => onChange({ ...photo, width: Number(e.target.value) })} className="mt-2 w-full accent-primary" /></label>
        <button onClick={onRemove} className="mt-2 flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /> Törlés</button>
      </div>}
    </div>
  </motion.div>;
}
