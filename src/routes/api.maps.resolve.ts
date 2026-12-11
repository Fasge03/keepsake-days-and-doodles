import { createFileRoute } from "@tanstack/react-router";

type Coords = { lat: number; lng: number };
function coordsFrom(text: string): Coords | null {
  const match = text.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/) ?? text.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/) ?? text.match(/[?&](?:q|query|center|ll)=(-?\d+(?:\.\d+)?)(?:,|%2C)(-?\d+(?:\.\d+)?)/i);
  if (!match) return null; const lat = Number(match[1]), lng = Number(match[2]);
  return Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
function allowed(url: URL) { return url.protocol === "https:" && (url.hostname === "maps.app.goo.gl" || url.hostname === "goo.gl" || url.hostname === "google.com" || url.hostname.endsWith(".google.com")); }
export const Route = createFileRoute("/api/maps/resolve")({ server: { handlers: { POST: async ({ request }) => {
  try { const body = await request.json() as { url?: string }; if (typeof body.url !== "string" || body.url.length > 3000) return Response.json({ error: "?rv?nytelen link." }, { status: 400 });
    let url = new URL(body.url); if (!allowed(url)) return Response.json({ error: "Google Maps-linket adj meg." }, { status: 400 });
    const response = await fetch(url, { redirect: "follow", signal: AbortSignal.timeout(8000) }); url = new URL(response.url); if (!allowed(url)) return Response.json({ error: "A link nem Google Maps-helyre mutat." }, { status: 400 });
    const resolved = coordsFrom(url.href); if (resolved) return Response.json({ ...resolved, name: decodeURIComponent(url.pathname.match(/\/place\/([^/]+)/)?.[1]?.replaceAll("+", " ") ?? "") || undefined, url: url.href });
    const rawName = url.searchParams.get("query") ?? url.searchParams.get("q") ?? url.pathname.match(/\/place\/([^/]+)/)?.[1]?.replaceAll("+", " ");
    if (!rawName) return Response.json({ error: "A linkb?l nem olvashat? ki hely. Pr?b?lj meg egy megosztott Google Maps-helylinket." }, { status: 422 });
    const geo = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(decodeURIComponent(rawName))}&limit=1`, { signal: AbortSignal.timeout(8000) }); const data = await geo.json() as { features?: Array<{ geometry?: { coordinates?: [number, number] }; properties?: { name?: string; city?: string } }> }; const feature = data.features?.[0], pair = feature?.geometry?.coordinates;
    if (!pair) return Response.json({ error: "Nem tal?lhat? a hely. Adj meg egy pontosabb Google Maps-linket." }, { status: 422 }); return Response.json({ lat: pair[1], lng: pair[0], name: feature?.properties?.name ?? feature?.properties?.city ?? rawName, url: url.href });
  } catch { return Response.json({ error: "Nem siker?lt feldolgozni ezt a Maps-linket." }, { status: 400 }); }
} } } });
