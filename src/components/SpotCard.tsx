import { Heart, ImageIcon } from 'lucide-react';
import { BEST_TIMES, categoryOf, type Spot } from '@/types/spot';
import { cn } from '@/lib/utils';

interface Props {
  spot: Spot;
  active?: boolean;
  rank?: number;
  extra?: string;
  onClick?: () => void;
}

const SpotCard = ({ spot, active, rank, extra, onClick }: Props) => {
  const cat = categoryOf(spot.category);
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'flex w-full gap-3 rounded-2xl border bg-card p-2 text-left transition-shadow hover:shadow-md',
        active && 'border-primary ring-1 ring-primary',
      )}
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl bg-muted">
        {spot.photoUrl ? (
          <img src={spot.photoUrl.replace('/960px-', '/250px-')} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-muted-foreground/50">
            <ImageIcon className="h-6 w-6" />
          </div>
        )}
        {rank != null && (
          <span className="absolute left-1 top-1 flex h-6 min-w-6 items-center justify-center rounded-full bg-foreground px-1.5 font-display text-xs font-bold text-background">
            {rank}
          </span>
        )}
      </div>
      <div className="min-w-0 flex-1 py-0.5">
        <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
          <span className="h-2 w-2 shrink-0 rounded-full" style={{ background: cat.color }} />
          <span className="truncate">
            {cat.label} · {spot.cityName}
          </span>
        </div>
        <h3 className="mt-0.5 truncate font-display text-[15px] font-semibold leading-tight">{spot.name}</h3>
        <p className="mt-0.5 line-clamp-1 text-xs text-muted-foreground">{spot.description}</p>
        <div className="mt-1.5 flex items-center gap-2 text-[11px] text-muted-foreground">
          {extra && <span className="rounded-full bg-accent px-2 py-0.5 font-semibold text-accent-foreground">{extra}</span>}
          {spot.bestTime && spot.bestTime !== 'any' && (
            <span className="rounded-full bg-secondary px-2 py-0.5">{BEST_TIMES[spot.bestTime]}</span>
          )}
          {spot.crowd === 3 && <span className="rounded-full bg-secondary px-2 py-0.5">Expect a line</span>}
          <span className="ml-auto flex items-center gap-1">
            <Heart className="h-3 w-3" />
            {spot.likes}
          </span>
        </div>
      </div>
    </button>
  );
};

export default SpotCard;
