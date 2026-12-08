import { useEffect, useRef, useState } from 'react';
import { Camera, CheckCircle2, LocateFixed, MapPin, X } from 'lucide-react';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BEST_TIMES, CATEGORIES, CROWD, type BestTime, type CategoryId, type Crowd, type Spot } from '@/types/spot';
import { CITIES } from '@/data/cities';
import { coordText, distanceKm, getPosition } from '@/lib/geo';
import { readPhoto } from '@/lib/photo';
import { POINTS, addSpot, saveProfile, useStore } from '@/lib/store';
import { cn } from '@/lib/utils';
import { parsePost } from '@/lib/embed';

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  /** coordinate chosen by clicking the map */
  picked: { lat: number; lng: number } | null;
  /** hide the dialog and let the visitor click the map */
  onPickOnMap: () => void;
  onAdded: (spot: Spot) => void;
}

type PinSource = 'photo' | 'gps' | 'map';

const blank = {
  name: '',
  description: '',
  howToFind: '',
  category: 'photo' as CategoryId,
  bestTime: 'any' as BestTime,
  crowd: 2 as Crowd,
  cost: 'free' as 'free' | 'paid',
  facing: '',
  cityName: '',
  country: '',
  photoUrl: '',
  post: '',
};

const AddSpotDialog = ({ open, onOpenChange, picked, onPickOnMap, onAdded }: Props) => {
  const { profile } = useStore();
  const [f, setF] = useState(blank);
  const [pos, setPos] = useState<{ lat: number; lng: number; from: PinSource } | null>(null);
  const [who, setWho] = useState({ name: profile.name, instagram: profile.instagram ?? '', tiktok: profile.tiktok ?? '' });
  const [busy, setBusy] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const set = (patch: Partial<typeof blank>) => setF((p) => ({ ...p, ...patch }));

  const place = (lat: number, lng: number, from: PinSource) => {
    setPos({ lat, lng, from });
    const near = CITIES.map((c) => ({ c, d: distanceKm(lat, lng, c.lat, c.lng) })).sort((a, b) => a.d - b.d)[0];
    if (near.d < 60) setF((p) => ({ ...p, cityName: near.c.name, country: near.c.country }));
  };

  useEffect(() => {
    if (picked) place(picked.lat, picked.lng, 'map');
  }, [picked]);

  const onPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const chosen = e.target.files?.[0];
    e.target.value = '';
    if (!chosen) return;
    setBusy(true);
    try {
      const info = await readPhoto(chosen);
      set({ photoUrl: info.dataUrl, ...(info.facing != null ? { facing: String(info.facing) } : {}) });
      if (info.gps) {
        place(info.gps.lat, info.gps.lng, 'photo');
        toast.success('Exact location read from the photo');
      } else if (!pos) {
        toast.message('This photo has no location inside it', { description: 'Place the pin with the buttons below.' });
      }
    } catch {
      toast.error('Could not read this image.');
    } finally {
      setBusy(false);
    }
  };

  const useGps = async () => {
    setBusy(true);
    try {
      const p = await getPosition();
      place(p.lat, p.lng, 'gps');
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pos) return toast.error('Place the pin first: upload the original photo, use your location or click the map.');
    if (!f.name.trim() || !who.name.trim()) return;
    const nearest = CITIES.map((c) => ({ c, d: distanceKm(pos.lat, pos.lng, c.lat, c.lng) })).sort((a, b) => a.d - b.d)[0];
    const post = f.post.trim();
    if (post && !parsePost(post)) return toast.error('That link is not an Instagram, TikTok or YouTube post.');
    const facing = f.facing === '' ? undefined : ((Math.round(Number(f.facing)) % 360) + 360) % 360;
    try {
      const creator = { ...profile, name: who.name.trim(), instagram: who.instagram.trim(), tiktok: who.tiktok.trim() };
      saveProfile(creator);
      const spot = addSpot({
        name: f.name.trim(),
        description: f.description.trim(),
        howToFind: f.howToFind.trim() || undefined,
        category: f.category,
        bestTime: f.bestTime,
        crowd: f.crowd,
        cost: f.cost,
        facing: Number.isFinite(facing) ? facing : undefined,
        lat: pos.lat,
        lng: pos.lng,
        city: nearest.d < 60 ? nearest.c.slug : f.cityName.trim().toLowerCase(),
        cityName: f.cityName.trim() || 'Unknown',
        country: f.country.trim(),
        photoUrl: f.photoUrl || undefined,
        posts: post ? [post] : undefined,
        creator,
        pin: pos.from === 'map' ? 'approx' : 'exact',
      });
      const earned = POINTS.spot + (spot.pin === 'exact' ? POINTS.exactPin : 0);
      toast.success(`Spot added · +${earned} points`);
      setF(blank);
      setPos(null);
      onOpenChange(false);
      onAdded(spot);
    } catch (err) {
      toast.error((err as Error).message);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[92vh] overflow-y-auto sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-display text-xl">Add a content spot</DialogTitle>
          <DialogDescription>
            Mark where you stood, not what you photographed. Upload the original photo from your phone and the exact
            location is filled in for you.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} className="space-y-4">
          {/* photo */}
          {f.photoUrl ? (
            <div className="relative overflow-hidden rounded-xl border">
              <img src={f.photoUrl} alt="" className="h-44 w-full object-cover" />
              <button
                type="button"
                aria-label="Remove photo"
                onClick={() => set({ photoUrl: '' })}
                className="absolute right-2 top-2 rounded-full bg-black/70 p-1.5 text-white"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => file.current?.click()}
              className="flex w-full flex-col items-center gap-1 rounded-xl border-2 border-dashed py-7 text-sm text-muted-foreground hover:border-primary/50 hover:text-foreground"
            >
              <Camera className="h-5 w-5" />
              <span className="font-medium">Upload the shot you took here</span>
              <span className="text-xs">Use the original file; screenshots and downloads from Instagram have no location</span>
            </button>
          )}
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={onPhoto} />

          {/* pin */}
          <div className={cn('rounded-xl border p-3', pos ? 'border-emerald-500/50 bg-emerald-50' : 'bg-muted')}>
            <div className="flex items-center gap-2 text-sm font-semibold">
              {pos ? <CheckCircle2 className="h-4 w-4 text-emerald-600" /> : <MapPin className="h-4 w-4" />}
              {pos ? (
                <span className="font-mono">{coordText(pos.lat, pos.lng)}</span>
              ) : (
                <span>Where did you stand?</span>
              )}
              {pos && (
                <span className="ml-auto text-xs font-medium text-muted-foreground">
                  {pos.from === 'photo' ? 'from the photo' : pos.from === 'gps' ? 'your location' : 'picked on map'}
                </span>
              )}
            </div>
            <div className="mt-2 flex flex-wrap gap-2">
              <Button type="button" size="sm" variant="outline" className="rounded-full" disabled={busy} onClick={useGps}>
                <LocateFixed className="mr-1.5 h-3.5 w-3.5" />
                I am standing here now
              </Button>
              <Button type="button" size="sm" variant="outline" className="rounded-full" onClick={onPickOnMap}>
                <MapPin className="mr-1.5 h-3.5 w-3.5" />
                Pick on the map
              </Button>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cs-name">Name of the spot</Label>
            <Input id="cs-name" required value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="e.g. Skyline rock in Central Park" />
          </div>

          <div className="space-y-1.5">
            <Label>Category</Label>
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => set({ category: c.id })}
                  className={cn(
                    'flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium',
                    f.category === c.id ? 'border-foreground bg-foreground text-background' : 'bg-card',
                  )}
                >
                  <span className="h-2 w-2 rounded-full" style={{ background: c.color }} />
                  {c.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cs-desc">What do you get here?</Label>
            <Textarea id="cs-desc" rows={2} value={f.description} onChange={(e) => set({ description: e.target.value })} placeholder="The view, the dish, the vibe" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cs-how">How to find the exact standpoint</Label>
            <Textarea id="cs-how" rows={2} value={f.howToFind} onChange={(e) => set({ howToFind: e.target.value })} placeholder="Which entrance, which path, what to look for" />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="cs-post">Link to your post from here</Label>
            <Input id="cs-post" type="url" value={f.post} onChange={(e) => set({ post: e.target.value })} placeholder="Instagram, TikTok or YouTube link" />
            <p className="text-xs text-muted-foreground">The post is shown from the platform itself, with your account on it.</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label>Best time</Label>
              <Select value={f.bestTime} onValueChange={(v) => set({ bestTime: v as BestTime })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(BEST_TIMES).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Crowds</Label>
              <Select value={String(f.crowd)} onValueChange={(v) => set({ crowd: Number(v) as Crowd })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {Object.entries(CROWD).map(([k, v]) => (
                    <SelectItem key={k} value={k}>{v}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Cost</Label>
              <Select value={f.cost} onValueChange={(v) => set({ cost: v as 'free' | 'paid' })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="free">Free</SelectItem>
                  <SelectItem value="paid">Paid</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cs-facing">Camera faces (0–359°)</Label>
              <Input id="cs-facing" type="number" min={0} max={359} value={f.facing} onChange={(e) => set({ facing: e.target.value })} placeholder="optional" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cs-city">City</Label>
              <Input id="cs-city" required value={f.cityName} onChange={(e) => set({ cityName: e.target.value })} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="cs-country">Country</Label>
              <Input id="cs-country" value={f.country} onChange={(e) => set({ country: e.target.value })} />
            </div>
          </div>

          <div className="rounded-xl bg-muted p-3">
            <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Your credit on this spot</div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              <Input required aria-label="Your name" placeholder="Your name" value={who.name} onChange={(e) => setWho({ ...who, name: e.target.value })} />
              <Input aria-label="Instagram" placeholder="@instagram" value={who.instagram} onChange={(e) => setWho({ ...who, instagram: e.target.value })} />
              <Input aria-label="TikTok" placeholder="@tiktok" value={who.tiktok} onChange={(e) => setWho({ ...who, tiktok: e.target.value })} />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => onOpenChange(false)}>Cancel</Button>
            <Button type="submit" disabled={busy} className="rounded-full font-semibold">Publish spot</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddSpotDialog;
