import { useState } from 'react';
import GoogleMap from './GoogleMap';
import LeafletMap, { type MapProps } from './LeafletMap';

const KEY = (import.meta.env.VITE_GOOGLE_MAPS_KEY as string | undefined)?.trim();

/**
 * Google Maps when an API key is configured (.env.local), otherwise OpenStreetMap.
 * If Google refuses the key, the page falls back to OpenStreetMap and says why.
 */
const MapView = (props: MapProps) => {
  const [failed, setFailed] = useState<string | null>(null);
  if (KEY && !failed) return <GoogleMap {...props} apiKey={KEY} onFail={setFailed} />;
  return (
    <div className="relative h-full w-full">
      <LeafletMap {...props} />
      {failed && (
        <div className="absolute bottom-8 left-3 z-[500] max-w-xs rounded-xl bg-foreground px-3 py-2 text-xs text-background shadow-lg">
          {failed} Showing OpenStreetMap instead. Check that the key is valid, that the Maps JavaScript API is enabled
          for it, and that this address is allowed in its restrictions.
        </div>
      )}
    </div>
  );
};

export default MapView;
