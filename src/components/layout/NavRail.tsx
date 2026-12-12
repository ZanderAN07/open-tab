import {
  BarChart3,
  BookOpen,
  FileEdit,
  Home,
  Library,
  Play,
  Settings,
  Wrench,
} from 'lucide-react';
import { useUiStore } from '@/stores/uiStore';
import type { AppRoute } from '@/types/settings';
import { cn } from '@/utils/cn';

const NAV_ITEMS: ReadonlyArray<{ id: AppRoute; label: string; shortLabel: string; icon: typeof Home }> = [
  { id: 'home', label: 'Home', shortLabel: 'Home', icon: Home },
  { id: 'player', label: 'Tab Player', shortLabel: 'Player', icon: Play },
  { id: 'library', label: 'Library & Search', shortLabel: 'Library', icon: Library },
  { id: 'books', label: 'Study Books', shortLabel: 'Books', icon: BookOpen },
  { id: 'practice', label: 'Practice Studio', shortLabel: 'Practice', icon: BarChart3 },
  { id: 'tools', label: 'Tuner & Tools', shortLabel: 'Tools', icon: Wrench },
  { id: 'editor', label: 'Tab Editor', shortLabel: 'Editor', icon: FileEdit },
  { id: 'settings', label: 'Settings', shortLabel: 'Settings', icon: Settings },
];

export function NavRail() {
  const route = useUiStore((s) => s.route);
  const setRoute = useUiStore((s) => s.setRoute);

  return (
    <nav
      aria-label="Primary navigation"
      data-testid="primary-nav-rail"
      className="hidden w-[54px] shrink-0 flex-col items-center justify-between border-r border-[var(--border-subtle)] bg-[var(--bg-surface)] py-2.5 md:flex"
    >
      <div className="flex w-full flex-col items-center gap-0.5 px-1.5">
        {NAV_ITEMS.slice(0, 7).map(({ id, label, shortLabel, icon: Icon }) => {
          const active = route === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setRoute(id)}
              title={label}
              aria-current={active ? 'page' : undefined}
              data-testid={`nav-${id}`}
              className={cn(
                'relative flex w-full flex-col items-center gap-0.5 rounded-md py-1.5 text-[9.5px] font-medium transition-colors cursor-pointer',
                active
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-secondary)]',
              )}
            >
              {active && (
                <span className="absolute left-0 top-2 bottom-2 w-[2px] rounded-r bg-[var(--accent)]" />
              )}
              <Icon className={cn('h-[15px] w-[15px]', active && 'text-[var(--accent)]')} />
              <span>{shortLabel}</span>
            </button>
          );
        })}
      </div>

      <div className="flex w-full flex-col items-center gap-0.5 px-1.5">
        {NAV_ITEMS.slice(7).map(({ id, label, shortLabel, icon: Icon }) => {
          const active = route === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setRoute(id)}
              title={label}
              aria-current={active ? 'page' : undefined}
              data-testid={`nav-${id}`}
              className={cn(
                'relative flex w-full flex-col items-center gap-0.5 rounded-md py-1.5 text-[9.5px] font-medium transition-colors cursor-pointer',
                active
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)]/60 hover:text-[var(--text-secondary)]',
              )}
            >
              {active && (
                <span className="absolute left-0 top-2 bottom-2 w-[2px] rounded-r bg-[var(--accent)]" />
              )}
              <Icon className={cn('h-[15px] w-[15px]', active && 'text-[var(--accent)]')} />
              <span>{shortLabel}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function MobileBottomNav() {
  const route = useUiStore((s) => s.route);
  const setRoute = useUiStore((s) => s.setRoute);

  const mobileRoutes: AppRoute[] = ['home', 'player', 'books', 'library', 'tools'];

  return (
    <nav
      aria-label="Mobile navigation"
      data-testid="mobile-bottom-nav"
      className="flex shrink-0 items-center justify-around border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-1.5 md:hidden"
    >
      {NAV_ITEMS.filter((item) => mobileRoutes.includes(item.id)).map(
        ({ id, shortLabel, icon: Icon }) => {
          const active = route === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setRoute(id)}
              data-testid={`mobile-nav-${id}`}
              className={cn(
                'flex flex-col items-center gap-0.5 rounded px-2.5 py-0.5 text-[10px] font-medium cursor-pointer',
                active ? 'text-[var(--accent)]' : 'text-[var(--text-muted)]',
              )}
            >
              <Icon className="h-4 w-4" />
              <span>{shortLabel}</span>
            </button>
          );
        },
      )}
    </nav>
  );
}
