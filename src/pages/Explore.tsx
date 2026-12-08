import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { List, Map as MapIcon, Search, X } from 'lucide-react';
import MapView from '@/components/MapView';
import SpotCard from '@/components/SpotCard';
import SpotDetail from '@/components/SpotDetail';
import AddSpotDialog from '@/components/AddSpotDialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { CATEGORIES, type CategoryId } from '@/types/spot';
import { CITIES, cityBySlug } from '@/data/cities';
import { allSpots, useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

const Explore = () => {
  const { slug } = useParams();
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const state = useStore();
  const spots = useMemo(() => allSpots(state), [state]);
  const city = cityBySlug(slug);
  const mobile = useIsMobile();

  const [query, setQuery] = useState('');
  const [cats, setCats] = useState<CategoryId[]>([]);
  const [showMap, setShowMap] = useState(true);
  const [picking, setPicking] = useState(false);
  const [moreCities, setMoreCities] = useState(false);
  const [picked, setPicked] = useState<{ lat: number; lng: number } | null>(null);

  const selectedId = params.get('spot');
  const adding = params.get('add') === '1';
  const patch = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    Object.entries(changes).forEach(([k, v]) => (v == null ? next.delete(k) : next.set(k, v)));
    setParams(next, { replace: true });
  };

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return spots.filter(
      (s) =>
        (!city || s.city === city.slug) &&
        (!cats.length || cats.includes(s.category)) &&
        (!q || `${s.name} ${s.cityName} ${s.country} ${s.description}`.toLowerCase().includes(q)),
    );
  }, [spots, city, cats, query]);

  const selected = spots.find((s) => s.id === selectedId) ?? null;

  // opening a shared link to a spot in another city should still show it
  useEffect(() => {
    if (selected && city && selected.city !== city.slug) navigate(`/?spot=${selected.id}`, { replace: true });
  }, [selected, city, navigate]);

  const view = city
    ? { key: city.slug, lat: city.lat, lng: city.lng, zoom: city.zoom }
    : ({ key: 'world', fit: true } as const);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    spots.forEach((s) => m.set(s.city, (m.get(s.city) ?? 0) + 1));
    return m;
  }, [spots]);

  return (
    <div className={cn('relative flex h-full', picking && 'picking')}>
      {/* list */}
      <aside
        className={cn(
          'flex w-full flex-col border-r bg-background md:w-[400px] md:shrink-0',
          showMap ? 'hidden md:flex' : 'flex',
        )}
      >
        <div className="space-y-3 border-b bg-card p-4">
          <div>
            <h1 className="font-display text-2xl font-bold leading-tight">
              {city ? `Content spots in ${city.name}` : 'Find the exact spot'}
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Where to stand, which way to face, when to go and if the line is worth it.
            </p>
          </div>

          <div className="no-scrollbar -mx-4 flex gap-1.5 overflow-x-auto px-4 md:flex-wrap md:overflow-visible">
            <button
              onClick={() => navigate('/')}
              className={cn(
                'shrink-0 rounded-full border px-3 py-1 text-sm font-medium',
                !city ? 'border-foreground bg-foreground text-background' : 'bg-card',
              )}
            >
              All
            </button>
            {(moreCities ? CITIES : CITIES.filter((c, i) => i < 8 || c.slug === city?.slug)).map((c) => (
              <button
                key={c.slug}
                disabled={!c.live && !counts.get(c.slug)}
                onClick={() => navigate(`/city/${c.slug}`)}
                title={c.live ? undefined : 'Starter spots for this city are on the way'}
                className={cn(
                  'shrink-0 rounded-full border px-3 py-1 text-sm font-medium disabled:opacity-45',
                  city?.slug === c.slug ? 'border-foreground bg-foreground text-background' : 'bg-card',
                )}
              >
                {c.name}
                {counts.get(c.slug) ? <span className="ml-1.5 opacity-60">{counts.get(c.slug)}</span> : <span className="ml-1.5 text-[10px] uppercase">soon</span>}
              </button>
            ))}
            <button
              onClick={() => setMoreCities(!moreCities)}
              className="shrink-0 rounded-full border border-dashed px-3 py-1 text-sm font-medium text-muted-foreground"
            >
              {moreCities ? 'Fewer cities' : `+${CITIES.length - 8} more cities`}
            </button>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search a place, city or country"
              className="rounded-full pl-9"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {CATEGORIES.map((c) => {
              const on = cats.includes(c.id);
              return (
                <button
                  key={c.id}
                  onClick={() => setCats(on ? cats.filter((x) => x !== c.id) : [...cats, c.id])}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium',
                    on ? 'border-foreground bg-foreground text-background' : 'bg-card text-muted-foreground',
                  )}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex-1 space-y-2 overflow-y-auto p-3">
          <p className="px-1 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            {visible.length} spot{visible.length === 1 ? '' : 's'}
          </p>
          {visible.map((s) => (
            <SpotCard
              key={s.id}
              spot={s}
              active={s.id === selectedId}
              onClick={() => {
                patch({ spot: s.id });
                setShowMap(true);
              }}
            />
          ))}
          {!visible.length && (
            <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              Nothing matches yet. Clear the filters, or be the first to add a spot here.
            </div>
          )}
        </div>
      </aside>

      {/* map */}
      <div className={cn('relative min-w-0 flex-1', showMap ? 'block' : 'hidden md:block')}>
        <MapView
          spots={visible}
          selectedId={selectedId}
          onSelect={(id) => !picking && patch({ spot: id })}
          onPick={
            picking
              ? (lat, lng) => {
                  setPicked({ lat, lng });
                  setPicking(false);
                  patch({ add: '1' });
                }
              : undefined
          }
          view={view}
          padRight={mobile || window.innerWidth < 768 ? 0 : 420}
        />
        {picking && (
          <div className="absolute left-1/2 top-4 z-[500] flex -translate-x-1/2 items-center gap-3 rounded-full bg-foreground py-2 pl-4 pr-2 text-sm font-medium text-background shadow-lg">
            Click the exact place where you stood
            <Button
              size="icon"
              variant="ghost"
              aria-label="Cancel"
              className="h-7 w-7 rounded-full text-background hover:bg-white/20 hover:text-background"
              onClick={() => {
                setPicking(false);
                patch({ add: '1' });
              }}
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}
      </div>

      <Button
        onClick={() => setShowMap(!showMap)}
        className="absolute bottom-4 left-1/2 z-[500] -translate-x-1/2 rounded-full bg-foreground px-5 font-semibold text-background shadow-lg hover:bg-foreground/90 md:hidden"
      >
        {showMap ? <List className="mr-1.5 h-4 w-4" /> : <MapIcon className="mr-1.5 h-4 w-4" />}
        {showMap ? `List · ${visible.length}` : 'Map'}
      </Button>

      {!picking && <SpotDetail spot={selected} onClose={() => patch({ spot: null })} />}

      <AddSpotDialog
        open={adding && !picking}
        onOpenChange={(o) => patch({ add: o ? '1' : null })}
        picked={picked}
        onPickOnMap={() => {
          setShowMap(true);
          setPicking(true);
          patch({ add: null, spot: null });
        }}
        onAdded={(s) => {
          setPicked(null);
          patch({ add: null, spot: s.id });
        }}
      />
    </div>
  );
};

export default Explore;
