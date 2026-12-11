import type { ReactNode } from "react";

export function WoodBox({ children, className = "", innerClassName = "" }: { children: ReactNode; className?: string; innerClassName?: string }) {
  return (
    <div className={`wood-frame relative rounded-2xl p-2 ${className}`}>
<div className={`wood-inset h-full rounded-xl bg-card ${innerClassName}`}>{children}</div>
    </div>
  );
}
