import { useId } from "react";
import { useStored } from "../lib/store";

export function PostIt({ title, storageKey, tilt = 0 }: { title: string; storageKey: string; tilt?: number }) {
  const [text, setText, ready] = useStored(storageKey, "");
  const id = useId();
  return (
    <div className="postit flex aspect-square w-full flex-col gap-1 p-4" style={{ rotate: `${tilt}deg` }}>
      <span aria-hidden className="absolute -top-2 left-1/2 h-5 w-16 -translate-x-1/2 rotate-[-3deg] bg-card/60 shadow-sm" />
      <label htmlFor={id} className="font-hand text-2xl font-bold leading-none">
        {title}
      </label>
      <textarea
        id={id}
        value={ready ? text : ""}
        onChange={(e) => setText(e.target.value)}
        placeholder="Üzenj valamit..."
        className="min-h-0 flex-1 resize-none bg-transparent font-hand text-xl leading-snug outline-hidden placeholder:text-postit-ink/45"
      />
    </div>
  );
}
