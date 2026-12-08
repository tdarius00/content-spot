import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { categoryOf, type Spot } from '@/types/spot';

export interface MapProps {
  spots: Spot[];
  selectedId?: string | null;
  onSelect?: (id: string) => void;
  /** when set, the next click on the map reports a coordinate instead of selecting */
  onPick?: (lat: number, lng: number) => void;
  /** changing this value re-frames the map */
  view: { key: string; lat: number; lng: number; zoom: number } | { key: string; fit: true };
  me?: { lat: number; lng: number } | null;
  /** width in px of a panel covering the right side of the map, so the selected pin stays visible */
  padRight?: number;
}

function pin(spot: Spot, selected: boolean) {
  const color = categoryOf(spot.category).color;
  const cone =
    selected && spot.facing != null
      ? `<svg class="cs-cone" viewBox="-60 -60 120 120" style="transform:rotate(${spot.facing}deg)"><path d="M0 0 L-26 -54 A60 60 0 0 1 26 -54 Z" fill="${color}" fill-opacity=".28" stroke="${color}" stroke-opacity=".6" stroke-width="1"/></svg>`
      : '';
  return L.divIcon({
    html: `${cone}<div class="cs-pin-dot" style="background:${color}"></div>`,
    className: `cs-pin${selected ? ' is-selected' : ''}`,
    iconSize: [22, 22],
    iconAnchor: [11, 11],
  });
}

const LeafletMap = ({ spots, selectedId, onSelect, onPick, view, me, padRight = 0 }: MapProps) => {
  const el = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const meMarker = useRef<L.Marker | null>(null);
  const cb = useRef({ onSelect, onPick });
  cb.current = { onSelect, onPick };
  const spotsRef = useRef(spots);
  spotsRef.current = spots;

  useEffect(() => {
    if (!el.current || map.current) return;
    const m = L.map(el.current, { zoomControl: false, worldCopyJump: true }).setView([30, 0], 2);
    L.control.zoom({ position: 'bottomright' }).addTo(m);
    // OpenStreetMap's own tiles: fine for a preview, to be replaced by Google Maps once there is an API key
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    m.on('click', (e) => cb.current.onPick?.(e.latlng.lat, e.latlng.lng));
    map.current = m;
    const ro = new ResizeObserver(() => m.invalidateSize());
    ro.observe(el.current);
    return () => {
      ro.disconnect();
      m.remove();
      map.current = null;
    };
  }, []);

  useEffect(() => {
    const g = layer.current;
    if (!g) return;
    g.clearLayers();
    spots.forEach((s) => {
      const selected = s.id === selectedId;
      L.marker([s.lat, s.lng], { icon: pin(s, selected), title: s.name, zIndexOffset: selected ? 1000 : 0 })
        .on('click', (e) => {
          L.DomEvent.stopPropagation(e);
          cb.current.onSelect?.(s.id);
        })
        .addTo(g);
    });
  }, [spots, selectedId]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    if ('fit' in view) {
      const pts = spotsRef.current.map((s) => [s.lat, s.lng] as [number, number]);
      if (pts.length) m.fitBounds(L.latLngBounds(pts), { padding: [40, 40], maxZoom: 15 });
    } else {
      m.setView([view.lat, view.lng], view.zoom, { animate: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [view.key]);

  useEffect(() => {
    const m = map.current;
    const s = spots.find((x) => x.id === selectedId);
    if (!m || !s) return;
    const zoom = Math.max(m.getZoom(), 16);
    const target = m.unproject(m.project([s.lat, s.lng], zoom).add([padRight / 2, 0]), zoom);
    m.flyTo(target, zoom, { duration: 0.6 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId]);

  useEffect(() => {
    const m = map.current;
    if (!m) return;
    meMarker.current?.remove();
    meMarker.current = null;
    if (me) {
      meMarker.current = L.marker([me.lat, me.lng], {
        icon: L.divIcon({ html: '<div class="cs-me"></div>', className: 'cs-pin', iconSize: [16, 16], iconAnchor: [8, 8] }),
        interactive: false,
      }).addTo(m);
    }
  }, [me]);

  return <div ref={el} className="h-full w-full" />;
};

export default LeafletMap;
