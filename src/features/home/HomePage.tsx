import {
  ArrowRight,
  Clock,
  Flame,
  FolderPlus,
  Music,
  Play,
  Sliders,
  Star,
  Upload,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useLibraryStore } from '@/stores/libraryStore';
import { PRACTICE_STATUS_LABELS, usePracticeStore } from '@/stores/practiceStore';
import { useUiStore } from '@/stores/uiStore';
import { computePracticeAnalytics } from '@/utils/practiceAnalytics';

interface HomePageProps {
  onOpenImportPicker: () => void;
}

export function HomePage({ onOpenImportPicker }: HomePageProps) {
  const tabs = useLibraryStore((s) => s.tabs);
  const collections = useLibraryStore((s) => s.collections);
  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const selectTab = useLibraryStore((s) => s.selectTab);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const createCollection = useLibraryStore((s) => s.createCollection);

  const sessions = usePracticeStore((s) => s.sessions);
  const setRoute = useUiStore((s) => s.setRoute);
  const pushToast = useUiStore((s) => s.pushToast);

  const [newColName, setNewColName] = useState('');

  const analytics = useMemo(() => computePracticeAnalytics(sessions), [sessions]);

  const continueTab = useMemo(() => {
    const active = tabs.find((t) => t.id === activeTabId);
    if (active) return active;
    const recent = [...tabs]
      .filter((t) => t.lastPlayedAt !== null)
      .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))[0];
    return recent ?? tabs[0] ?? null;
  }, [tabs, activeTabId]);

  const recentTabs = useMemo(
    () =>
      [...tabs]
        .filter((t) => t.lastPlayedAt !== null && t.id !== continueTab?.id)
        .sort((a, b) => (b.lastPlayedAt ?? 0) - (a.lastPlayedAt ?? 0))
        .slice(0, 5),
    [tabs, continueTab?.id],
  );

  const openTabInPlayer = (tabId: string) => {
    void selectTab(tabId);
    setRoute('player');
  };

  return (
    <div
      data-testid="home-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-5xl space-y-8 pb-12">
        {/* Editorial Hero Strip: Continue Practicing + Flat Telemetry Summary */}
        <section className="grid gap-6 border-b border-[var(--border-subtle)] pb-7 lg:grid-cols-3">
          <div className="flex flex-col justify-between lg:col-span-2">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--accent)]">
                Continue Practicing
              </span>

              {continueTab ? (
                <div className="mt-2">
                  <h1 className="text-2xl font-semibold tracking-tight text-[var(--text-primary)]">
                    {continueTab.title}
                  </h1>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {continueTab.artist}
                    {continueTab.genre ? ` · ${continueTab.genre}` : ''}
                    <span className="mx-1.5 text-[var(--text-muted)]">·</span>
                    <span className="font-mono text-[var(--text-muted)]">
                      {continueTab.tempo} BPM · {continueTab.tuningLabel} ·{' '}
                      {continueTab.format.toUpperCase()} ·{' '}
                      {PRACTICE_STATUS_LABELS[continueTab.practiceStatus]}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  Import your first Guitar Pro or MusicXML file to start practicing.
                </p>
              )}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              {continueTab && (
                <Button
                  variant="accent"
                  onClick={() => openTabInPlayer(continueTab.id)}
                  data-testid="home-continue-button"
                >
                  <Play className="h-3.5 w-3.5 fill-current" />
                  Resume in Player
                </Button>
              )}
              <Button variant="default" onClick={onOpenImportPicker}>
                <Upload className="h-3.5 w-3.5" />
                Import Tab File
              </Button>
              <Button variant="default" onClick={() => setRoute('tools')}>
                <Sliders className="h-3.5 w-3.5" />
                Tuner &amp; Tools
              </Button>
            </div>
          </div>

          {/* Flat Hairline Practice Telemetry */}
          <div className="flex flex-col justify-between border-t border-[var(--border-subtle)] pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Practice Progress
                </span>
                <button
                  type="button"
                  onClick={() => setRoute('practice')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Dashboard <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-2 divide-x divide-[var(--border-subtle)]">
                <div className="pr-4">
                  <div className="flex items-center gap-1 text-[10.5px] text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" /> Past 7 Days
                  </div>
                  <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                    {analytics.weekMinutes}m
                  </p>
                </div>
                <div className="pl-4">
                  <div className="flex items-center gap-1 text-[10.5px] text-[var(--text-muted)]">
                    <Flame className="h-3 w-3 text-[var(--accent)]" /> Streak
                  </div>
                  <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                    {analytics.currentStreakDays}d
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-[var(--text-muted)]">
              {analytics.totalSessions === 0
                ? 'Start a timed session in the Player or Practice Planner to record real progress.'
                : `${analytics.totalSessions} session${analytics.totalSessions === 1 ? '' : 's'} logged · ${analytics.totalMinutes} total min.`}
            </p>
          </div>
        </section>

        {/* Original Practice Suite — Clean Editorial Table */}
        <section>
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Practice Repertoire &amp; Original Studies
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                CC0-1.0 multi-track studies and your locally imported Guitar Pro / MusicXML files
              </p>
            </div>
            <button
              type="button"
              onClick={() => setRoute('library')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              View Library ({tabs.length}) <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {tabs.slice(0, 6).map((tab) => (
              <div
                key={tab.id}
                className="group flex flex-wrap items-center justify-between gap-3 py-2.5 transition-colors hover:bg-[var(--bg-surface)]/70"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <button
                    type="button"
                    onClick={() => openTabInPlayer(tab.id)}
                    aria-label={`Play ${tab.title}`}
                    className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--bg-elevated)] text-[var(--text-secondary)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white cursor-pointer"
                  >
                    <Play className="h-3 w-3 translate-x-[0.5px] fill-current" />
                  </button>
                  <div className="min-w-0">
                    <button
                      type="button"
                      onClick={() => openTabInPlayer(tab.id)}
                      className="truncate text-left text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      {tab.title}
                    </button>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <span>{tab.artist}</span>
                      {tab.genre && (
                        <>
                          <span>·</span>
                          <span>{tab.genre}</span>
                        </>
                      )}
                      {tab.techniques && tab.techniques.length > 0 && (
                        <>
                          <span>·</span>
                          <span className="truncate">{tab.techniques.slice(0, 3).join(', ')}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                  <span className="hidden text-[var(--text-muted)] sm:inline">
                    {tab.tuningLabel}
                  </span>
                  <span>{tab.tempo} BPM</span>
                  <span className="w-14 text-right text-[10px] uppercase text-[var(--text-muted)]">
                    {tab.format}
                  </span>
                  <button
                    type="button"
                    onClick={() => void toggleFavorite(tab.id)}
                    aria-label={`Toggle favorite for ${tab.title}`}
                    className="text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    <Star
                      className="h-3.5 w-3.5"
                      fill={tab.isFavorite ? 'currentColor' : 'none'}
                    />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Bottom 2-Column Editorial Split: Recently Played & Collections */}
        <section className="grid gap-8 md:grid-cols-2">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Recently Played
            </h2>
            {recentTabs.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                Other songs you open in the player will build your quick-resume history here.
              </p>
            ) : (
              <ul className="mt-2.5 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                {recentTabs.map((tab) => (
                  <li key={tab.id} className="flex items-center justify-between py-2.5 text-xs">
                    <button
                      type="button"
                      onClick={() => openTabInPlayer(tab.id)}
                      className="flex min-w-0 items-center gap-2 text-left hover:text-[var(--accent)] cursor-pointer"
                    >
                      <Music className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                      <span className="truncate font-medium text-[var(--text-primary)]">
                        {tab.title}
                      </span>
                    </button>
                    <span className="shrink-0 font-mono text-[10.5px] text-[var(--text-muted)]">
                      {tab.tuningLabel} · {tab.tempo} BPM
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Personal Collections
              </h2>
              <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                {collections.length} saved
              </span>
            </div>

            <form
              className="mt-2.5 flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!newColName.trim()) return;
                createCollection(newColName);
                pushToast({ title: `Created collection "${newColName.trim()}"`, variant: 'success' });
                setNewColName('');
              }}
            >
              <input
                type="text"
                value={newColName}
                onChange={(e) => setNewColName(e.target.value)}
                placeholder="New collection (e.g. Live Setlist, Warm-Ups)…"
                className="h-8 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
              <Button type="submit" size="md">
                <FolderPlus className="h-3.5 w-3.5" />
                Create
              </Button>
            </form>

            {collections.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                Organize tabs into setlists or focused practice playlists—stored privately in your browser.
              </p>
            ) : (
              <ul className="mt-3 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                {collections.map((col) => (
                  <li key={col.id} className="flex items-center justify-between py-2.5 text-xs">
                    <span className="font-medium text-[var(--text-primary)]">{col.name}</span>
                    <button
                      type="button"
                      onClick={() => setRoute('library')}
                      className="font-mono text-[11px] text-[var(--accent)] hover:underline cursor-pointer"
                    >
                      {col.tabIds.length} {col.tabIds.length === 1 ? 'tab' : 'tabs'} →
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
