import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import SpotCard from '@/components/SpotCard';
import { CITIES } from '@/data/cities';
import { allSpots, useStore } from '@/lib/store';
import { cn } from '@/lib/utils';

const Top = () => {
  const state = useStore();
  const navigate = useNavigate();
  const [city, setCity] = useState<string | null>(null);
  const spots = useMemo(() => allSpots(state), [state]);
  const cities = CITIES.filter((c) => spots.some((s) => s.city === c.slug));

  // most saved first; ties keep the curated order, which lists the best-known spots first
  const top = useMemo(
    () =>
      spots
        .map((s, i) => ({ s, i }))
        .filter(({ s }) => !city || s.city === city)
        .sort((a, b) => b.s.likes - a.s.likes || a.i - b.i)
        .slice(0, 10)
        .map(({ s }) => s),
    [spots, city],
  );

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-2xl space-y-4 p-4 pb-10">
        <div>
          <h1 className="font-display text-3xl font-bold">Top 10 spots</h1>
          <p className="mt-1 text-sm text-muted-foreground">The spots people saved the most.</p>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {[{ slug: null as string | null, name: 'Everywhere' }, ...cities].map((c) => (
            <button
              key={c.slug ?? 'all'}
              onClick={() => setCity(c.slug)}
              className={cn(
                'rounded-full border px-3 py-1 text-sm font-medium',
                city === c.slug ? 'border-foreground bg-foreground text-background' : 'bg-card',
              )}
            >
              {c.name}
            </button>
          ))}
        </div>
        <div className="space-y-2">
          {top.map((s, i) => (
            <SpotCard key={s.id} spot={s} rank={i + 1} onClick={() => navigate(`/city/${s.city}?spot=${s.id}`)} />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Top;
