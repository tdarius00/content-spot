import { Clock, Compass, Copy, Heart, Navigation, Share2, Ticket, Trash2, Users, Crosshair, Play } from 'lucide-react';
import { toast } from 'sonner';
import { Sheet, SheetContent, SheetDescription, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { BEST_TIMES, CROWD, categoryOf, type Spot } from '@/types/spot';
import { compass, coordText, directionsUrl } from '@/lib/geo';
import { deleteSpot, handle, toggleLike, useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { parsePosts } from '@/lib/embed';

interface Props {
  spot: Spot | null;
  onClose: () => void;
}

const SOCIAL = [
  { key: 'instagram', label: 'Instagram', url: (h: string) => `https://instagram.com/${h}` },
  { key: 'tiktok', label: 'TikTok', url: (h: string) => `https://tiktok.com/@${h}` },
  { key: 'youtube', label: 'YouTube', url: (h: string) => `https://youtube.com/@${h}` },
  { key: 'facebook', label: 'Facebook', url: (h: string) => `https://facebook.com/${h}` },
] as const;

function Fact({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="rounded-xl bg-muted p-3">
      <div className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <div className="mt-1 text-sm font-semibold">{value}</div>
    </div>
  );
}

const SpotDetail = ({ spot, onClose }: Props) => {
  const mobile = useIsMobile();
  const { liked } = useStore();
  if (!spot) return null;
  const cat = categoryOf(spot.category);
  const isLiked = liked.includes(spot.id);
  const coords = coordText(spot.lat, spot.lng);
  const posts = parsePosts(spot.posts);

  const copy = async (text: string, msg: string) => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(msg);
    } catch {
      toast.error('Could not copy. Select the text manually.');
    }
  };

  return (
    <Sheet open onOpenChange={(o) => !o && onClose()} modal={mobile}>
      <SheetContent
        side={mobile ? 'bottom' : 'right'}
        onInteractOutside={(e) => !mobile && e.preventDefault()}
        className={cn('overflow-y-auto p-0', mobile ? 'max-h-[88vh] rounded-t-3xl' : 'w-[420px] sm:max-w-[420px]')}
      >
        {spot.photoUrl ? (
          <div className="relative">
            <img src={spot.photoUrl} alt={spot.name} className="h-60 w-full object-cover" />
            {spot.photoCredit && (
              <a
                href={spot.photoCreditUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="absolute bottom-2 left-2 max-w-[90%] truncate rounded-full bg-black/60 px-2 py-0.5 text-[10px] text-white"
              >
                Photo: {spot.photoCredit}
              </a>
            )}
          </div>
        ) : (
          <div className="h-10" />
        )}

        <div className="space-y-5 p-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: cat.color }} />
              {cat.label} · {spot.cityName}, {spot.country}
            </div>
            <SheetTitle className="mt-1 font-display text-2xl font-bold leading-tight">{spot.name}</SheetTitle>
            <SheetDescription className="mt-2 text-sm leading-relaxed text-foreground/80">{spot.description}</SheetDescription>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button asChild className="rounded-full font-semibold">
              <a href={directionsUrl(spot.lat, spot.lng)} target="_blank" rel="noopener noreferrer">
                <Navigation className="mr-1.5 h-4 w-4" />
                Take me there
              </a>
            </Button>
            <Button
              variant={isLiked ? 'default' : 'outline'}
              className={cn('rounded-full font-semibold', isLiked && 'bg-foreground text-background hover:bg-foreground/90')}
              onClick={() => toggleLike(spot.id)}
            >
              <Heart className={cn('mr-1.5 h-4 w-4', isLiked && 'fill-current')} />
              {isLiked ? 'Saved' : 'Save'} · {spot.likes}
            </Button>
          </div>

          {posts.length > 0 && (
            <div>
              <div className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                Shot here · {posts.length} post{posts.length === 1 ? '' : 's'}
              </div>
              <div className="no-scrollbar -mx-5 flex snap-x gap-3 overflow-x-auto px-5">
                {posts.map((p) =>
                  p.inline ? (
                    <div key={p.href} className="w-[320px] shrink-0 snap-start">
                      <iframe
                        src={p.src}
                        title={`${p.label} post shot at ${spot.name}`}
                        loading="lazy"
                        allow="encrypted-media; picture-in-picture; fullscreen"
                        className="w-full rounded-xl border bg-muted"
                        style={{ height: p.height }}
                      />
                      <a
                        href={p.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mt-1 block text-xs font-medium text-muted-foreground hover:text-primary"
                      >
                        Open the original on {p.label}
                      </a>
                    </div>
                  ) : (
                    <a
                      key={p.href}
                      href={p.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex w-full shrink-0 snap-start items-center gap-3 rounded-xl bg-foreground p-3 text-background hover:opacity-90"
                    >
                      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-background/15">
                        <Play className="h-4 w-4 fill-current" />
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">Watch the video shot here</span>
                        <span className="block truncate text-xs opacity-70">
                          {p.author ? `@${p.author} on ${p.label}` : p.label}
                        </span>
                      </span>
                    </a>
                  ),
                )}
              </div>
            </div>
          )}

          {spot.howToFind && (
            <div className="rounded-2xl border-2 border-dashed border-primary/40 bg-primary/5 p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary">
                <Crosshair className="h-4 w-4" />
                Where exactly to stand
              </div>
              <p className="mt-1.5 text-sm leading-relaxed">{spot.howToFind}</p>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2">
            {spot.bestTime && <Fact icon={Clock} label="Best time" value={BEST_TIMES[spot.bestTime]} />}
            {spot.facing != null && <Fact icon={Compass} label="Camera faces" value={`${compass(spot.facing)} · ${spot.facing}°`} />}
            {spot.crowd && <Fact icon={Users} label="Crowds" value={CROWD[spot.crowd]} />}
            {spot.cost && (
              <Fact icon={Ticket} label="Cost" value={spot.costNote || (spot.cost === 'free' ? 'Free' : 'Paid entry')} />
            )}
          </div>

          <div className="flex items-center justify-between gap-3 rounded-xl border p-3">
            <div className="min-w-0">
              <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
                {spot.pin === 'exact' ? 'Exact standpoint' : 'Standpoint (placed from maps, not yet confirmed on site)'}
              </div>
              <div className="font-mono text-sm font-semibold">{coords}</div>
            </div>
            <Button size="icon" variant="ghost" aria-label="Copy coordinates" onClick={() => copy(coords, 'Coordinates copied')}>
              <Copy className="h-4 w-4" />
            </Button>
          </div>

          {spot.creator?.name && (
            <div className="rounded-xl bg-muted p-3">
              <div className="text-[11px] font-medium uppercase tracking-wide text-muted-foreground">Shared by</div>
              <div className="mt-0.5 font-semibold">{spot.creator.name}</div>
              <div className="mt-2 flex flex-wrap gap-2">
                {SOCIAL.map((s) => {
                  const h = handle(spot.creator?.[s.key]);
                  return h ? (
                    <a
                      key={s.key}
                      href={s.url(h)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="rounded-full bg-card px-3 py-1 text-xs font-medium hover:text-primary"
                    >
                      {s.label} · @{h}
                    </a>
                  ) : null;
                })}
              </div>
            </div>
          )}

          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="rounded-full"
              onClick={() => copy(`${location.origin}/?spot=${spot.id}`, 'Link copied')}
            >
              <Share2 className="mr-1.5 h-3.5 w-3.5" />
              Share
            </Button>
            {spot.source === 'community' && (
              <Button
                variant="ghost"
                size="sm"
                className="rounded-full text-destructive hover:text-destructive"
                onClick={() => {
                  if (confirm(`Delete "${spot.name}"? This cannot be undone.`)) {
                    deleteSpot(spot.id);
                    onClose();
                  }
                }}
              >
                <Trash2 className="mr-1.5 h-3.5 w-3.5" />
                Delete my spot
              </Button>
            )}
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default SpotDetail;
