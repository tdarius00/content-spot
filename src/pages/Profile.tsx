import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import SpotCard from '@/components/SpotCard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { POINTS, allSpots, pointsOf, saveProfile, useStore } from '@/lib/store';

const FIELDS = [
  { key: 'name', label: 'Display name', placeholder: 'How your credit appears' },
  { key: 'instagram', label: 'Instagram', placeholder: '@username' },
  { key: 'tiktok', label: 'TikTok', placeholder: '@username' },
  { key: 'youtube', label: 'YouTube', placeholder: '@channel' },
  { key: 'facebook', label: 'Facebook', placeholder: 'page name' },
] as const;

const Profile = () => {
  const state = useStore();
  const navigate = useNavigate();
  const [form, setForm] = useState(state.profile);
  const pts = pointsOf(state);
  const all = useMemo(() => allSpots(state), [state]);
  const mine = all.filter((s) => s.source === 'community');
  const saved = all.filter((s) => state.liked.includes(s.id));
  const progress = pts.next ? Math.min(100, (pts.total / pts.next.at) * 100) : 100;

  return (
    <div className="h-full overflow-y-auto">
      <div className="mx-auto max-w-2xl space-y-6 p-4 pb-10">
        <h1 className="font-display text-3xl font-bold">Profile</h1>

        <section className="rounded-2xl bg-foreground p-5 text-background">
          <div className="flex items-end justify-between">
            <div>
              <div className="text-xs font-medium uppercase tracking-wide opacity-60">Level</div>
              <div className="font-display text-2xl font-bold">{pts.level}</div>
            </div>
            <div className="text-right">
              <div className="font-display text-4xl font-bold text-[hsl(var(--accent))]">{pts.total}</div>
              <div className="text-xs opacity-60">points</div>
            </div>
          </div>
          <Progress value={progress} className="mt-4 h-2 bg-white/15" />
          <p className="mt-2 text-xs opacity-70">
            {pts.next ? `${pts.next.at - pts.total} points to ${pts.next.name}. ` : ''}
            +{POINTS.spot} per spot, +{POINTS.exactPin} when the location comes from your photo or GPS, +{POINTS.like} per save.
          </p>
        </section>

        <section className="space-y-3 rounded-2xl border bg-card p-5">
          <div>
            <h2 className="font-display text-lg font-semibold">Your accounts</h2>
            <p className="text-sm text-muted-foreground">Shown on every spot you add, so people who use your spots can follow you.</p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {FIELDS.map((f) => (
              <div key={f.key} className="space-y-1.5">
                <Label htmlFor={`p-${f.key}`}>{f.label}</Label>
                <Input
                  id={`p-${f.key}`}
                  placeholder={f.placeholder}
                  value={form[f.key] ?? ''}
                  onChange={(e) => setForm({ ...form, [f.key]: e.target.value })}
                />
              </div>
            ))}
          </div>
          <Button
            className="rounded-full font-semibold"
            onClick={() => {
              saveProfile(form);
              toast.success('Profile saved');
            }}
          >
            Save
          </Button>
          <p className="text-xs text-muted-foreground">
            Preview build: your profile and the spots you add are kept in this browser only. Accounts and a shared map come next.
          </p>
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Your spots · {mine.length}</h2>
          {mine.map((s) => (
            <SpotCard key={s.id} spot={s} onClick={() => navigate(`/?spot=${s.id}`)} />
          ))}
          {!mine.length && (
            <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
              You have not added a spot yet.{' '}
              <Link to="/?add=1" className="font-semibold text-primary">
                Add your first one
              </Link>
            </div>
          )}
        </section>

        <section className="space-y-2">
          <h2 className="font-display text-lg font-semibold">Saved · {saved.length}</h2>
          {saved.map((s) => (
            <SpotCard key={s.id} spot={s} onClick={() => navigate(`/?spot=${s.id}`)} />
          ))}
          {!saved.length && <p className="text-sm text-muted-foreground">Spots you save show up here.</p>}
        </section>
      </div>
    </div>
  );
};

export default Profile;
