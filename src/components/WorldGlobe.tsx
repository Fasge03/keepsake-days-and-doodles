import Globe, { type GlobeMethods } from 'react-globe.gl';
import { useEffect, useRef, useState } from 'react';
import type { Place } from '@/lib/store';

const earthTexture = 'https://unpkg.com/three-globe/example/img/earth-blue-marble.jpg';
const reliefTexture = 'https://unpkg.com/three-globe/example/img/earth-topology.png';
export default function WorldGlobe({ places, onPick, onPlace }: { places: Place[]; onPick: (lat: number, lng: number) => void; onPlace: (place: Place) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const globe = useRef<GlobeMethods | undefined>(undefined);
  const [width, setWidth] = useState(800);
  const [colors, setColors] = useState({ pin: '', atmosphere: '', clear: '' });
  useEffect(() => {
    const el = container.current;
    if (!el) return;
    const css = getComputedStyle(el);
    const resolve = (token: string) => {
      const canvas = document.createElement('canvas'); canvas.width = 1; canvas.height = 1;
      const ctx = canvas.getContext('2d'); if (!ctx) return '';
      ctx.fillStyle = css.getPropertyValue(token).trim(); ctx.fillRect(0, 0, 1, 1);
      const pixel = ctx.getImageData(0, 0, 1, 1).data;
      return `rgba(${pixel[0] ?? 0},${pixel[1] ?? 0},${pixel[2] ?? 0},${(pixel[3] ?? 0) / 255})`;
    };
    setColors({ pin: resolve('--globe-pin'), atmosphere: resolve('--globe-atmosphere'), clear: resolve('--globe-clear') });
    const observer = new ResizeObserver(entries => { const entry = entries[0]; if (entry) setWidth(entry.contentRect.width); });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return <div ref={container} className="w-full overflow-hidden" aria-label="Forgatható földgömb">
    {colors.pin && <Globe ref={globe} width={width} height={Math.min(650, width + 100)} backgroundColor={colors.clear} globeImageUrl={earthTexture} bumpImageUrl={reliefTexture} atmosphereColor={colors.atmosphere}
      pointsData={places} pointLat="lat" pointLng="lng" pointColor={() => colors.pin} pointRadius={0.65} pointAltitude={0.035}
      pointLabel={obj => { const place = places.find(p => p === obj); return place?.name.replace(/[&<>"']/g, '') ?? ''; }}
      onGlobeClick={({ lat, lng }) => onPick(lat, lng)} onPointClick={obj => { const place = places.find(p => p === obj); if (place) onPlace(place); }}
      onGlobeReady={() => {
        const current = globe.current;
        if (!current) return;
        current.pointOfView({ lat: 35, lng: 20, altitude: 2.2 });
        const controls = current.controls();
        controls.enableDamping = true;
        controls.enableZoom = true;
        controls.minDistance = 72;
        controls.maxDistance = 700;
        controls.zoomSpeed = 1.1;
      }} />}
  </div>;
}
