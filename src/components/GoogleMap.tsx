/// <reference types="google.maps" />
import { useEffect, useRef, useState } from 'react';
import { categoryOf, type Spot } from '@/types/spot';
import type { MapProps } from './LeafletMap';

let loading: Promise<void> | null = null;

function loadGoogle(key: string) {
  loading ??= new Promise<void>((resolve, reject) => {
    const w = window as unknown as Record<string, unknown>;
    w.__csMapsReady = () => resolve();
    // Google calls this when the key is wrong, restricted, or the Maps JavaScript API is not enabled
    w.gm_authFailure = () => reject(new Error('Google Maps rejected the API key.'));
    const s = document.createElement('script');
    s.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&v=weekly&loading=async&callback=__csMapsReady`;
    s.async = true;
    s.onerror = () => reject(new Error('Google Maps could not be loaded.'));
    document.head.appendChild(s);
  });
  return loading;
}

/** A wedge on the ground showing which way the camera points. */
function cone(spot: Spot): google.maps.LatLngLiteral[] {
  const pts: google.maps.LatLngLiteral[] = [{ lat: spot.lat, lng: spot.lng }];
  const metres = 55;
  for (let a = -28; a <= 28; a += 7) {
    const t = (((spot.facing ?? 0) + a) * Math.PI) / 180;
    pts.push({
      lat: spot.lat + (metres * Math.cos(t)) / 111320,
      lng: spot.lng + (metres * Math.sin(t)) / (111320 * Math.cos((spot.lat * Math.PI) / 180)),
    });
  }
  return pts;
}

interface Props extends MapProps {
  apiKey: string;
  onFail: (message: string) => void;
}

const GoogleMap = ({ apiKey, onFail, spots, selectedId, onSelect, onPick, view, me, padRight = 0 }: Props) => {
  const el = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<google.maps.Map | null>(null);
  const drawn = useRef<(google.maps.Marker | google.maps.Polygon)[]>([]);
  const meMarker = useRef<google.maps.Marker | null>(null);
  const cb = useRef({ onSelect, onPick, onFail });
  cb.current = { onSelect, onPick, onFail };
  const spotsRef = useRef(spots);
  spotsRef.current = spots;

  useEffect(() => {
    let alive = true;
    loadGoogle(apiKey)
      .then(() => {
        if (!alive || !el.current) return;
        const m = new google.maps.Map(el.current, {
          center: { lat: 30, lng: 0 },
          zoom: 2,
          disableDefaultUI: true,
          zoomControl: true,
          mapTypeControl: true,
          mapTypeControlOptions: { position: google.maps.ControlPosition.LEFT_BOTTOM },
          gestureHandling: 'greedy',
          clickableIcons: false,
        });
        m.addListener('click', (e: google.maps.MapMouseEvent) => {
          if (e.latLng) cb.current.onPick?.(e.latLng.lat(), e.latLng.lng());
        });
        setMap(m);
      })
      .catch((err: Error) => alive && cb.current.onFail(err.message));
    // an auth failure can also arrive after the script has loaded
    const fail = () => cb.current.onFail('Google Maps rejected the API key.');
    (window as unknown as Record<string, unknown>).gm_authFailure = fail;
    return () => {
      alive = false;
    };
  }, [apiKey]);

  useEffect(() => {
    if (!map) return;
    drawn.current.forEach((d) => d.setMap(null));
    drawn.current = spots.flatMap((s) => {
      const selected = s.id === selectedId;
      const color = categoryOf(s.category).color;
      const marker = new google.maps.Marker({
        map,
        position: { lat: s.lat, lng: s.lng },
        title: s.name,
        zIndex: selected ? 1000 : 1,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: selected ? 12 : 8.5,
          fillColor: color,
          fillOpacity: 1,
          strokeColor: '#ffffff',
          strokeWeight: 3,
        },
      });
      marker.addListener('click', () => cb.current.onSelect?.(s.id));
      if (!selected || s.facing == null) return [marker];
      const wedge = new google.maps.Polygon({
        map,
        paths: cone(s),
        fillColor: color,
        fillOpacity: 0.28,
        strokeColor: color,
        strokeOpacity: 0.7,
        strokeWeight: 1,
        clickable: false,
      });
      return [marker, wedge];
    });
  }, [map, spots, selectedId]);

  useEffect(() => {
    if (!map) return;
    if ('fit' in view) {
      const pts = spotsRef.current;
      if (!pts.length) return;
      const b = new google.maps.LatLngBounds();
      pts.forEach((s) => b.extend({ lat: s.lat, lng: s.lng }));
      map.fitBounds(b, 40);
    } else {
      map.setCenter({ lat: view.lat, lng: view.lng });
      map.setZoom(view.zoom);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, view.key]);

  useEffect(() => {
    const s = spots.find((x) => x.id === selectedId);
    if (!map || !s) return;
    if ((map.getZoom() ?? 0) < 17) map.setZoom(17);
    map.panTo({ lat: s.lat, lng: s.lng });
    if (padRight) map.panBy(padRight / 2, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, selectedId]);

  useEffect(() => {
    meMarker.current?.setMap(null);
    meMarker.current = null;
    if (map && me) {
      meMarker.current = new google.maps.Marker({
        map,
        position: me,
        clickable: false,
        icon: { path: google.maps.SymbolPath.CIRCLE, scale: 7, fillColor: '#2563eb', fillOpacity: 1, strokeColor: '#fff', strokeWeight: 3 },
      });
    }
  }, [map, me]);

  return <div ref={el} className="h-full w-full" />;
};

export default GoogleMap;
