import type { ReactNode } from "react";
import { FrameSprig } from "./FrameSprig";

export function WoodBox({ children, className = "", innerClassName = "" }: { children: ReactNode; className?: string; innerClassName?: string }) {
  return (
    <div className={`wood-frame relative rounded-2xl p-2 ${className}`}>
      <FrameSprig variant="rise" className="pointer-events-none absolute -left-5 -top-5 z-10 h-12 w-12" /><div className={`wood-inset h-full rounded-xl bg-card ${innerClassName}`}>{children}</div>
    </div>
  );
}
