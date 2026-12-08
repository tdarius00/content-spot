import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LocateFixed } from 'lucide-react';
import { toast } from 'sonner';
import SpotCard from '@/components/SpotCard';
import { Button } from '@/components/ui/button';
import { distanceKm, formatDistance, getPosition } from '@/lib/geo';
import { allSpots, useStore } from '@/lib/store';

const Near = () => {
  const state = useStore();
  const navigate = useNavigate();
  const [me, setMe] = useState<{ lat: number; lng: number } | null>(null);
  const [busy, setBusy] = useState(false);

  const nearest = useMemo(() => {
    if (!me) return [];
    return allSpots(state)
      .map((s) => ({ s, d: distanceKm(me.lat, me.lng, s.lat, s.lng) }))
      .sort((a, b) => a.d - b.d)
      .slice(0, 20);
  }, [state, me]);

  const locate = async () => {
    setBusy(true);
    try {
      setMe(await getPosition());
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-2xl space-y-4 p-4 pb-10">
        <div>
          <h1 className="font-display text-3xl font-bold">Near me</h1>
          <p className="mt-1 text-sm text-muted-foreground">The 20 closest spots to where you are right now.</p>
        </div>

        {!me ? (
          <div className="rounded-2xl border bg-card p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Your location is used only on this device to sort the list. It is not stored or sent anywhere.
            </p>
            <Button onClick={locate} disabled={busy} className="mt-4 rounded-full font-semibold">
              <LocateFixed className="mr-1.5 h-4 w-4" />
              {busy ? 'Finding you…' : 'Use my location'}
            </Button>
          </div>
        ) : (
          <div className="space-y-2">
            {nearest.map(({ s, d }) => (
              <SpotCard key={s.id} spot={s} extra={formatDistance(d)} onClick={() => navigate(`/?spot=${s.id}`)} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Near;
