import { useCallback, useEffect, useState } from "react";
import { readSharedState, writeSharedState } from "./supabase";

export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    const localValue = (() => {
      try {
        const raw = localStorage.getItem(key);
        return raw ? (JSON.parse(raw) as T) : null;
      } catch {
        return null;
      }
    })();
    if (localValue !== null) setValue(localValue);

    void readSharedState(key)
      .then((sharedValue) => {
        if (!active) return;
        if (sharedValue !== null) setValue(sharedValue as T);
        setReady(true);
      })
      .catch(() => {
        if (active) setReady(true);
      });

    return () => {
      active = false;
    };
  }, [key]);

  useEffect(() => {
    if (!ready) return;
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      return;
    }
    void writeSharedState(key, value).catch(() => undefined);
  }, [key, value, ready]);

  const update = useCallback((next: T | ((previous: T) => T)) => setValue(next), []);
  return [value, update, ready] as const;
}

export function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

export function fileToDataUrl(file: File, max = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      c.getContext("2d")?.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(url);
      resolve(c.toDataURL("image/jpeg", 0.8));
    };
    img.onerror = reject;
    img.src = url;
  });
}

export type CalEvent = { id: string; date: string; title: string; time?: string };

export type Trip = { id: string; title: string; text: string; images: string[]; created: number };

export type Place = { id: string; name: string; lat: number; lng: number; tripId?: string; mapsUrl?: string };

export function parseLocal(s: string) {
  return new Date(s.includes("T") ? s : `${s}T00:00:00`);
}

export function toLocalInput(s: string | null | undefined) {
  if (!s) return "";
  const d = parseLocal(s);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${dateKey(d)}T${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`;
}

function addMonths(d: Date, n: number) {
  const r = new Date(d);
  const day = r.getDate();
  r.setDate(1);
  r.setMonth(r.getMonth() + n);
  const last = new Date(r.getFullYear(), r.getMonth() + 1, 0).getDate();
  r.setDate(Math.min(day, last));
  return r;
}

export function diffParts(from: Date, to: Date) {
  if (to.getTime() <= from.getTime()) return { years: 0, months: 0, days: 0, hours: 0, minutes: 0, seconds: 0, done: true };
  let total = (to.getFullYear() - from.getFullYear()) * 12 + to.getMonth() - from.getMonth();
  let anchor = addMonths(from, total);
  if (anchor.getTime() > to.getTime()) {
    total -= 1;
    anchor = addMonths(from, total);
  }
  let s = Math.floor((to.getTime() - anchor.getTime()) / 1000);
  const days = Math.floor(s / 86400);
  s -= days * 86400;
  const hours = Math.floor(s / 3600);
  s -= hours * 3600;
  const minutes = Math.floor(s / 60);
  return { years: Math.floor(total / 12), months: total % 12, days, hours, minutes, seconds: s - minutes * 60, done: false };
}

export function dateKey(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}
