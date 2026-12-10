import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ClientOnly } from '@tanstack/react-router';
import { lazy, Suspense, useState } from 'react';
import { MapPin, Plus, X, Trash2 } from 'lucide-react';
import { PageIn } from '@/components/TopNav';
import { Button } from '@/components/ui/button';
import { WoodBox } from '@/components/WoodBox';
import { pageHead } from '@/lib/head';
import { useStored, uid, type Place, type Trip } from '@/lib/store';
const WorldGlobe = lazy(() => import('@/components/WorldGlobe'));
export const Route = createFileRoute('/world')({ head: () => pageHead('A mi Világunk', 'Közös helyeink a forgatható földgömbön, az utazási albumainkkal.'), component: WorldPage });
function WorldPage() {
  const [places, setPlaces] = useStored<Place[]>('world-places', []);
  const [trips] = useStored<Trip[]>('trips', []);
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const navigate = useNavigate();
  const openAlbum = (place: Place) => { if (place.tripId) void navigate({ to: '/trips', search: { album: place.tripId } }); };
  return <PageIn className="bg-world"><div className="mx-auto max-w-5xl">
    <header className="flex flex-wrap items-center justify-between gap-4"><h1 className="font-hand text-5xl">A mi Világunk</h1><Button onClick={() => setLocation({ lat: 47.5, lng: 19.04 })}><Plus /> Hely hozzáadása</Button></header>
    <ClientOnly fallback={<div className="h-96" />}><Suspense fallback={<div className="h-96" />}><WorldGlobe places={places} onPick={(lat,lng) => setLocation({ lat,lng })} onPlace={openAlbum} /></Suspense></ClientOnly>
    <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{places.map(place => <li key={place.id}><WoodBox><div className="flex items-center gap-2 p-3"><Button variant="ghost" className="min-w-0 flex-1 justify-start" onClick={() => openAlbum(place)}><MapPin /><span className="truncate">{place.name}</span></Button><Button variant="ghost" size="icon" aria-label={`${place.name} törlése`} onClick={() => setPlaces(p => p.filter(x => x.id !== place.id))}><Trash2 /></Button></div></WoodBox></li>)}</ul>
  </div>{location && <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-4"><WoodBox className="w-full max-w-md"><form className="space-y-4 p-5" onSubmit={e => { e.preventDefault(); const data = new FormData(e.currentTarget); const name = String(data.get('name') ?? '').trim(); const tripId = String(data.get('trip') ?? ''); if (!name || !tripId) return; setPlaces(p => [...p, { id: uid(), name, lat: Number(data.get('lat')), lng: Number(data.get('lng')), tripId }]); setLocation(null); }}>
    <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Új hely</h2><Button type="button" variant="ghost" size="icon" aria-label="Bezárás" onClick={() => setLocation(null)}><X /></Button></div>
    <label className="block">Hely neve<input name="name" required autoFocus className="mt-1 w-full rounded-md border bg-background p-2" /></label>
    <div className="grid grid-cols-2 gap-3"><label>Szélesség<input name="lat" type="number" step="any" min={-90} max={90} defaultValue={location.lat.toFixed(4)} required className="mt-1 w-full rounded-md border bg-background p-2" /></label><label>Hosszúság<input name="lng" type="number" step="any" min={-180} max={180} defaultValue={location.lng.toFixed(4)} required className="mt-1 w-full rounded-md border bg-background p-2" /></label></div>
    <label className="block">Trips album<select name="trip" required className="mt-1 w-full rounded-md border bg-background p-2"><option value="">Válassz albumot</option>{trips.map(t => <option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
    {!trips.length && <p className="text-sm text-muted-foreground">Először adj hozzá egy eseményt a Trips oldalon.</p>}
    <Button type="submit" disabled={!trips.length} className="w-full">Mentés</Button>
  </form></WoodBox></div>}</PageIn>;
}
