import { useEffect, useRef } from "react";
import type { Place } from "@/lib/store";

declare global { interface Window { L?: any } }
function loadLeaflet() {
  if (window.L) return Promise.resolve(window.L);
  return new Promise<any>((resolve, reject) => {
    if (!document.querySelector("link[data-leaflet]")) { const link = document.createElement("link"); link.rel = "stylesheet"; link.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"; link.dataset.leaflet = "true"; document.head.append(link); }
    const existing = document.querySelector<HTMLScriptElement>("script[data-leaflet]");
    if (existing) { existing.addEventListener("load", () => resolve(window.L)); existing.addEventListener("error", reject); return; }
    const script = document.createElement("script"); script.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"; script.dataset.leaflet = "true"; script.onload = () => resolve(window.L); script.onerror = reject; document.body.append(script);
  });
}
export default function WorldMap({ places, onPick, onPlace }: { places: Place[]; onPick: (lat: number, lng: number) => void; onPlace: (place: Place) => void }) {
  const node = useRef<HTMLDivElement>(null), map = useRef<any>(null), layers = useRef<any[]>([]), callbacks = useRef({ onPick, onPlace });
  callbacks.current = { onPick, onPlace };
  useEffect(() => { let dead = false; void loadLeaflet().then((L) => { if (dead || !node.current) return; const instance = L.map(node.current).setView([25, 10], 2); map.current = instance; L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' }).addTo(instance); instance.on("click", (event: any) => callbacks.current.onPick(event.latlng.lat, event.latlng.lng)); setTimeout(() => instance.invalidateSize(), 100); }).catch(() => { if (node.current) node.current.dataset.error = "true"; }); return () => { dead = true; map.current?.remove(); map.current = null; }; }, []);
  useEffect(() => { const L = window.L, instance = map.current; if (!L || !instance) return; layers.current.forEach((layer) => layer.remove()); layers.current = places.map((place) => { const icon = L.divIcon({ className: "map-pin-icon", html: '<img src="/map-pin-reference.png" alt="" style="width:38px;height:58px;object-fit:contain;filter:drop-shadow(0 2px 3px #0005)"/>', iconSize: [38, 58], iconAnchor: [19, 56] }); const marker = L.marker([place.lat, place.lng], { icon }).addTo(instance); marker.bindTooltip(place.name); marker.on("click", () => callbacks.current.onPlace(place)); return marker; }); }, [places]);
  return <div ref={node} role="application" aria-label="Interaktív utcatérkép" className="relative z-0 mt-4 h-[60vh] min-h-[420px] w-full overflow-hidden rounded-2xl border shadow-soft" />;
}
