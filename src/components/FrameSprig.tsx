function Blossom({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  return (
    <g>
      {[0, 72, 144, 216, 288].map((a) => (
        <ellipse
          key={a}
          cx={cx}
          cy={cy - r}
          rx={r * 0.62}
          ry={r}
          fill="var(--blossom)"
          stroke="oklch(0.6 0.1 15)"
          strokeWidth="0.6"
          transform={`rotate(${a} ${cx} ${cy})`}
        />
      ))}
      <circle cx={cx} cy={cy} r={r * 0.45} fill="oklch(0.85 0.12 85)" />
    </g>
  );
}

function Leaf({ d }: { d: string }) {
  return <path d={d} fill="var(--leaf)" stroke="oklch(0.42 0.08 145)" strokeWidth="0.6" />;
}

export function FrameSprig({ variant, className = "" }: { variant: "rise" | "trail"; className?: string }) {
  if (variant === "rise") {
    return (
      <svg viewBox="0 0 60 70" className={className} aria-hidden="true">
        <path d="M44 68 C40 52 34 40 24 24" fill="none" stroke="oklch(0.45 0.07 140)" strokeWidth="2" strokeLinecap="round" />
        <path d="M38 50 C46 44 50 36 50 30" fill="none" stroke="oklch(0.45 0.07 140)" strokeWidth="1.5" strokeLinecap="round" />
        <Leaf d="M40 56 C30 56 24 50 22 44 C30 44 37 48 40 56 Z" />
        <Leaf d="M33 40 C40 34 48 34 52 38 C46 43 38 44 33 40 Z" />
        <Leaf d="M28 32 C20 30 15 24 14 18 C21 20 27 25 28 32 Z" />
        <Blossom cx={22} cy={18} r={7} />
        <Blossom cx={50} cy={26} r={4.5} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 70 60" className={className} aria-hidden="true">
      <path d="M4 4 C18 8 30 16 40 30 C46 38 50 46 54 52" fill="none" stroke="oklch(0.45 0.07 140)" strokeWidth="2" strokeLinecap="round" />
      <Leaf d="M16 9 C20 2 28 0 34 2 C30 8 22 11 16 9 Z" />
      <Leaf d="M28 20 C26 28 20 32 14 33 C16 26 22 21 28 20 Z" />
      <Leaf d="M40 30 C46 24 54 23 60 26 C54 32 46 33 40 30 Z" />
      <Leaf d="M47 42 C44 48 38 50 33 50 C36 44 42 41 47 42 Z" />
      <Blossom cx={56} cy={52} r={5.5} />
    </svg>
  );
}
