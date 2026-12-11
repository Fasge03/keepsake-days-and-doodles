import postit from "@/assets/postit-reference.png.asset.json";
import { useId } from "react";
import { useStored } from "../lib/store";

export function PostIt({ title, storageKey, tilt = 0 }: { title: string; storageKey: string; tilt?: number }) {
  const [text, setText, ready] = useStored(storageKey, "");
  const id = useId();
  return (
    <div className="relative mx-auto aspect-square w-full max-w-[320px]" style={{ rotate: `${tilt}deg` }}>
      <img src={postit.url} alt="" aria-hidden="true" className="absolute inset-0 h-full w-full object-contain" />
      <label htmlFor={id} className="absolute left-[14%] right-[14%] top-[22%] z-10 font-hand text-2xl font-bold text-postit-ink">{title}</label>
      <textarea id={id} value={ready ? text : ""} onChange={(e) => setText(e.target.value)} placeholder="Üzenj valamit..." className="absolute bottom-[13%] left-[14%] right-[14%] top-[34%] z-10 resize-none bg-transparent font-hand text-xl leading-snug text-postit-ink outline-none placeholder:text-postit-ink/70" />
    </div>
  );
}
