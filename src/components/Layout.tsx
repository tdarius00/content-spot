import { NavLink, Outlet, Link } from 'react-router-dom';
import { Compass, Flame, LocateFixed, Plus, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const NAV = [
  { to: '/', label: 'Explore', icon: Compass, end: true },
  { to: '/top', label: 'Top spots', icon: Flame },
  { to: '/near', label: 'Near me', icon: LocateFixed },
  { to: '/me', label: 'Profile', icon: User },
];

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 shrink-0">
      <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden>
        <rect width="32" height="32" rx="8" fill="hsl(var(--primary))" />
        <path
          d="M8 12V8h4M24 12V8h-4M8 20v4h4M24 20v4h-4"
          fill="none"
          stroke="#fff"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="16" cy="16" r="3.2" fill="#fff" />
      </svg>
      <span className="font-display text-lg font-bold leading-none">Content Spot</span>
    </Link>
  );
}

const Layout = () => (
  <div className="flex h-full flex-col">
    <header className="flex h-14 shrink-0 items-center gap-4 border-b bg-card px-4">
      <Logo />
      <nav className="ml-4 hidden items-center gap-1 md:flex">
        {NAV.map((n) => (
          <NavLink
            key={n.to}
            to={n.to}
            end={n.end}
            className={({ isActive }) =>
              cn(
                'rounded-full px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground',
                isActive && 'bg-secondary text-foreground',
              )
            }
          >
            {n.label}
          </NavLink>
        ))}
      </nav>
      <Button asChild size="sm" className="ml-auto rounded-full font-semibold">
        <Link to="/?add=1">
          <Plus className="mr-1 h-4 w-4" />
          Add a spot
        </Link>
      </Button>
    </header>

    <main className="min-h-0 flex-1">
      <Outlet />
    </main>

    <nav className="grid shrink-0 grid-cols-4 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      {NAV.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.end}
          className={({ isActive }) =>
            cn(
              'flex flex-col items-center gap-0.5 py-2 text-[11px] font-medium text-muted-foreground',
              isActive && 'text-primary',
            )
          }
        >
          <n.icon className="h-5 w-5" />
          {n.label}
        </NavLink>
      ))}
    </nav>
  </div>
);

export default Layout;
