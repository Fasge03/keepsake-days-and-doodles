import { createFileRoute, useNavigate } from '@tanstack/react-router';
import { ClientOnly } from '@tanstack/react-router';
import { lazy, Suspense, useState } from 'react';
import { Camera, ExternalLink, MapPin, Plus, Trash2, X } from 'lucide-react';
import { PageIn } from '@/components/TopNav';
import { Button } from '@/components/ui/button';
import { WoodBox } from '@/components/WoodBox';
import { pageHead } from '@/lib/head';
import { useStored, uid, type Place, type Trip } from '@/lib/store';

const WorldMap = lazy(() => import('@/components/WorldMap'));
type Coordinates = { lat: number; lng: number };

export const Route = createFileRoute('/world')({
  validateSearch: (search: Record<string, unknown>): { album?: string } =>
    typeof search['album'] === 'string' ? { album: search['album'] } : {},
  head: () => pageHead('A mi Világunk', 'Közös helyeink az interaktív térképen, az utazási albumainkkal.'),
  component: WorldPage,
});

function parseMapLink(raw: string): { coordinates?: Coordinates; searchText?: string; url: string } {
  const url = new URL(raw.trim());
  const host = url.hostname.toLowerCase();
  if (!(host === 'google.com' || host.endsWith('.google.com') || host === 'goo.gl' || host === 'maps.app.goo.gl')) {
    throw new Error('Google Maps-linket adj meg.');
  }
  const match = url.href.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/)
    ?? url.href.match(/!3d(-?\d+(?:\.\d+)?)!4d(-?\d+(?:\.\d+)?)/)
    ?? url.href.match(/[?&](?:q|query|center|ll)=(-?\d+(?:\.\d+)?)[,%2C]+(-?\d+(?:\.\d+)?)/i);
  if (match) {
    const lat = Number(match[1]);
    const lng = Number(match[2]);
    if (Number.isFinite(lat) && Number.isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180) {
      return { coordinates: { lat, lng }, url: url.toString() };
    }
  }
  const placePath = url.pathname.match(/\/place\/([^/]+)/)?.[1];
  const query = url.searchParams.get('query') ?? url.searchParams.get('q') ?? url.searchParams.get('destination');
  const searchText = query ?? (placePath ? decodeURIComponent(placePath.replaceAll('+', ' ')) : undefined);
  return { searchText, url: url.toString() };
}

async function geocode(text: string): Promise<{ coordinates: Coordinates; name?: string }> {
  const response = await fetch(`https://photon.komoot.io/api/?q=${encodeURIComponent(text)}&limit=1`);
  if (!response.ok) throw new Error('A helykereső most nem érhető el.');
  const data = await response.json() as { features?: Array<{ geometry?: { coordinates?: [number, number] }; properties?: { name?: string; city?: string } }> };
  const feature = data.features?.[0];
  const pair = feature?.geometry?.coordinates;
  if (!pair || pair.length !== 2) throw new Error('Nem találtam helyet a Google Maps-linkben. Próbálj meg egy megosztott helylinket.');
  return { coordinates: { lng: pair[0], lat: pair[1] }, name: feature.properties?.name ?? feature.properties?.city };
}

function WorldPage() {
  const [places, setPlaces] = useStored<Place[]>('world-places', []);
  const [trips] = useStored<Trip[]>('trips', []);
  const [locationOpen, setLocationOpen] = useState(false);
  const [picked, setPicked] = useState<Coordinates | null>(null);
  const [placeName, setPlaceName] = useState('');
  const [mapsUrl, setMapsUrl] = useState('');
  const [tripId, setTripId] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const openAlbum = (place: Place) => {
    if (!place.tripId || !trips.some((trip) => trip.id === place.tripId)) return;
    void navigate({ to: '/trips', search: { album: place.tripId } });
  };
  const openForm = (coordinates?: Coordinates) => {
    setPicked(coordinates ?? null);
    setMapsUrl(coordinates ? `https://www.google.com/maps?q=${coordinates.lat},${coordinates.lng}` : '');
    setPlaceName('');
    setError('');
    setLocationOpen(true);
  };
  const closeForm = () => { setLocationOpen(false); setSaving(false); };

  const savePlace = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    setError('');
    try {
      let parsed: ReturnType<typeof parseMapLink> | null = null;
      let coordinates = picked;
      let guessedName: string | undefined;
      if (mapsUrl.trim()) {
        const response = await fetch('/api/maps/resolve', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ url: mapsUrl.trim() }) });
        const result = await response.json() as { lat?: number; lng?: number; name?: string; url?: string; error?: string };
        if (!response.ok || result.lat == null || result.lng == null) throw new Error(result.error || 'Nem siker?lt feldolgozni a Google Maps-linket.');
        parsed = { coordinates: { lat: result.lat, lng: result.lng }, searchText: result.name, url: result.url || mapsUrl.trim() };
        coordinates = parsed.coordinates; guessedName = result.name;
      }
      if (!coordinates) throw new Error('Illeszd be a Google Maps-hely megosztási linkjét.');
      const trip = trips.find((candidate) => candidate.id === tripId);
      const name = placeName.trim() || guessedName || parsed?.searchText || trip?.title || 'Közös hely';
      setPlaces((previous) => [...previous, { id: uid(), name, lat: coordinates.lat, lng: coordinates.lng, ...(tripId ? { tripId } : {}), ...(parsed?.url ? { mapsUrl: parsed.url } : {}) }]);
      closeForm();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Nem sikerült beolvasni ezt a Google Maps-linket.');
      setSaving(false);
    }
  };

  return <PageIn className="bg-world">
    <div className="mx-auto max-w-5xl">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-hand text-5xl">A mi Világunk</h1>
        <Button onClick={() => openForm()}><Plus /> Hely hozzáadása</Button>
      </header>
      <p className="mb-2 mt-2 text-sm text-muted-foreground">Nagyíts, mozgasd a térképet, vagy kattints egy pontra a mentéshez.</p>
      <ClientOnly fallback={<div className="h-96" />}>
        <Suspense fallback={<div className="h-96" />}>
          <WorldMap places={places} onPick={(lat, lng) => openForm({ lat, lng })} onPlace={openAlbum} />
        </Suspense>
      </ClientOnly>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {places.map((place) => <li key={place.id}>
          <WoodBox><div className="flex items-center gap-2 p-3">
            <Button variant="ghost" className="min-w-0 flex-1 justify-start" onClick={() => openAlbum(place)}><MapPin /><span className="truncate">{place.name}</span></Button>
            <a href={place.mapsUrl ?? `https://www.google.com/maps?q=${place.lat},${place.lng}`} target="_blank" rel="noreferrer" aria-label={`${place.name} megnyitása Google Mapsen`} className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-primary"><ExternalLink className="h-4 w-4" /></a>
            <a href={`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${place.lat},${place.lng}`} target="_blank" rel="noreferrer" aria-label={`${place.name} utcanézete`} title="Utcanézet" className="rounded-lg p-2 text-muted-foreground hover:bg-secondary hover:text-primary"><Camera className="h-4 w-4" /></a>
            <Button variant="ghost" size="icon" aria-label={`${place.name} törlése`} onClick={() => setPlaces((previous) => previous.filter((item) => item.id !== place.id))}><Trash2 /></Button>
          </div></WoodBox>
        </li>)}
      </ul>
    </div>
    {locationOpen && <div className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/25 p-4" onClick={closeForm}>
      <WoodBox className="w-full max-w-md"><form className="space-y-4 p-5" onSubmit={(event) => void savePlace(event)} onClick={(event) => event.stopPropagation()}>
        <div className="flex items-center justify-between"><h2 className="text-xl font-semibold">Új hely</h2><Button type="button" variant="ghost" size="icon" aria-label="Bezárás" onClick={closeForm}><X /></Button></div>
        <label className="block text-sm">Google Maps-link<input name="maps" type="text" value={mapsUrl} onChange={(event) => setMapsUrl(event.target.value)} placeholder="Illeszd be a megosztott linket" className="mt-1 w-full rounded-md border bg-background p-2" /></label>
        <label className="block text-sm">Hely neve<input name="name" value={placeName} onChange={(event) => setPlaceName(event.target.value)} placeholder="Például: kedvenc kávézónk" className="mt-1 w-full rounded-md border bg-background p-2" /></label>
        <label className="block text-sm">Utazás (nem kötelező)<select value={tripId} onChange={(event) => setTripId(event.target.value)} className="mt-1 w-full rounded-md border bg-background p-2"><option value="">Nincs utazáshoz kötve</option>{trips.map((trip) => <option key={trip.id} value={trip.id}>{trip.title}</option>)}</select></label>
        {picked && <p className="text-xs text-muted-foreground">A térképen kiválasztott pont lesz elmentve.</p>}
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" disabled={saving} className="w-full">{saving ? 'Hely keresése…' : 'Pin mentése'}</Button>
      </form></WoodBox>
    </div>}
  </PageIn>;
}
