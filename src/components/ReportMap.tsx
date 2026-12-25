'use client';
import { useEffect, useRef, useState } from 'react';
import 'leaflet/dist/leaflet.css';
import { COLORS, STATUS, Report } from '@/types';
type Props = { reports?: Report[]; onSelect?: (id: string) => void; onPick?: (lat: number, lng: number) => void; point?: [number, number] };
export default function ReportMap({ reports = [], onSelect, onPick, point }: Props) {
  const el = useRef<HTMLDivElement>(null), pick = useRef(onPick), select = useRef(onSelect);
  pick.current = onPick; select.current = onSelect;
  const [m, setM] = useState<any>(null);
  useEffect(() => {
    let map: any, gone = false;
    import('leaflet').then(({ default: L }) => {
      if (gone) return;
      map = L.map(el.current).setView([24.8607, 67.0011], 11);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' }).addTo(map);
      map.on('click', (e: any) => pick.current?.(e.latlng.lat, e.latlng.lng));
      setM({ L, map, layer: L.layerGroup().addTo(map) });
    });
    return () => { gone = true; map?.remove(); };
  }, []);
  useEffect(() => {
    if (!m) return;
    m.layer.clearLayers();
    reports.forEach((r) => {
      const box = document.createElement('div'); // textContent keeps user text from running as HTML
      box.textContent = `${r.cat} (${STATUS[r.s]}): ${r.place}`;
      m.L.circleMarker([r.lat, r.lng], { radius: 9, color: '#fff', weight: 2, fillColor: COLORS[r.s], fillOpacity: 1 })
        .bindPopup(box).on('click', () => select.current?.(r.id)).addTo(m.layer);
    });
    if (point) m.L.circleMarker(point, { radius: 11, color: '#0b6e99', weight: 4 }).addTo(m.layer);
  }, [m, reports, point?.[0], point?.[1]]);
  useEffect(() => { if (m && point) m.map.setView(point, 15); }, [m, point?.[0], point?.[1]]);
  return <div ref={el} className="map" aria-label="Map of Karachi" />;
}
