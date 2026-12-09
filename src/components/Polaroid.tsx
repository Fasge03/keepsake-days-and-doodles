import { motion, useMotionValue } from "motion/react";
import { RotateCw, X } from "lucide-react";
import { useRef } from "react";

export type Photo = { id: string; src: string; x: number; y: number; r: number; caption?: string };

export function Polaroid({
  photo,
  onChange,
  onRemove,
  constraints,
}: {
  photo: Photo;
  onChange: (p: Photo) => void;
  onRemove: () => void;
  constraints: React.RefObject<HTMLDivElement | null>;
}) {
  const x = useMotionValue(photo.x);
  const y = useMotionValue(photo.y);
  const rotate = useMotionValue(photo.r);
  const ref = useRef<HTMLDivElement>(null);

  const startRotate = (e: React.PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();
    const el = ref.current;
    if (!el) return;
    const b = el.getBoundingClientRect();
    const cx = b.left + b.width / 2;
    const cy = b.top + b.height / 2;
    const a0 = Math.atan2(e.clientY - cy, e.clientX - cx);
    const r0 = rotate.get();
    const move = (ev: PointerEvent) => {
      const a = Math.atan2(ev.clientY - cy, ev.clientX - cx);
      rotate.set(r0 + ((a - a0) * 180) / Math.PI);
    };
    const up = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      onChange({ ...photo, x: x.get(), y: y.get(), r: rotate.get() });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
  };

  return (
    <motion.div
      ref={ref}
      drag
      dragMomentum={false}
      dragConstraints={constraints}
      dragElastic={0.05}
      style={{ x, y, rotate }}
      initial={{ scale: 0.6, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.03 }}
      whileDrag={{ scale: 1.08, zIndex: 30, boxShadow: "0 30px 60px -20px rgba(0,0,0,0.35)" }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      onDragEnd={() => onChange({ ...photo, x: x.get(), y: y.get(), r: rotate.get() })}
      className="group absolute left-0 top-0 z-10 w-48 cursor-grab touch-none bg-card p-3 pb-12 shadow-soft active:cursor-grabbing"
    >
      <img src={photo.src} alt={photo.caption ?? "Photo"} draggable={false} className="aspect-square w-full select-none object-cover" />
      {photo.caption && <p className="absolute bottom-3 left-0 right-0 text-center font-hand text-xl text-foreground">{photo.caption}</p>}
      <button aria-label="Remove photo" onPointerDown={(e) => e.stopPropagation()} onClick={onRemove} className="absolute -left-3 -top-3 rounded-full border bg-card p-1 opacity-0 shadow-nav transition group-hover:opacity-100">
        <X className="h-3.5 w-3.5" />
      </button>
      <button aria-label="Rotate photo" onPointerDown={startRotate} className="absolute -right-3 -top-3 cursor-alias rounded-full border bg-card p-1 opacity-0 shadow-nav transition group-hover:opacity-100">
        <RotateCw className="h-3.5 w-3.5" />
      </button>
    </motion.div>
  );
}
