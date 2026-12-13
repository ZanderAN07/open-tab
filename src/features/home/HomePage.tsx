import {
  ArrowRight,
  Clock,
  Database,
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
import { useTranslation } from '@/i18n/useTranslation';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePracticeStore } from '@/stores/practiceStore';
import { useUiStore } from '@/stores/uiStore';
import type { LibraryTabSummary } from '@/types/library';
import { computePracticeAnalytics } from '@/utils/practiceAnalytics';

interface HomePageProps {
  onOpenImportPicker: () => void;
}

export function HomePage({ onOpenImportPicker }: HomePageProps) {
  const { t, masteryLabel } = useTranslation();
  const tabs = useLibraryStore((s) => s.tabs);
  const collections = useLibraryStore((s) => s.collections);
  const catalogReport = useLibraryStore((s) => s.catalogReport);
  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const selectTab = useLibraryStore((s) => s.selectTab);
  const setDetailTabId = useLibraryStore((s) => s.setDetailTabId);
  const toggleFavorite = useLibraryStore((s) => s.toggleFavorite);
  const createCollection = useLibraryStore((s) => s.createCollection);
  const setSearchQuery = useLibraryStore((s) => s.setSearchQuery);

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

  const realStats = useMemo(() => {
    const composers = new Set(tabs.map((t) => t.composer || t.artist).filter(Boolean));
    const genres = new Set(tabs.map((t) => t.genre).filter(Boolean));
    const datasets = new Set(tabs.map((t) => t.dataset).filter(Boolean));
    return {
      totalScores: tabs.length,
      composersCount: composers.size,
      genresCount: genres.size,
      datasetsCount: datasets.size,
      chordsCount: catalogReport?.chordsDb?.totalChords ?? 0,
      voicingsCount: catalogReport?.chordsDb?.totalVoicings ?? 0,
    };
  }, [tabs, catalogReport]);

  const curatedShelves = useMemo(() => {
    const count = (pred: (t: LibraryTabSummary) => boolean) => tabs.filter(pred).length;
    const genreCounts = new Map<string, number>();
    for (const t of tabs) {
      if (!t.genre) continue;
      genreCounts.set(t.genre, (genreCounts.get(t.genre) ?? 0) + 1);
    }
    const topGenres = [...genreCounts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 4)
      .map(([genre, cnt]) => ({
        id: `genre-${genre.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
        label: genre,
        query: genre.split('/')[0]?.trim() || genre,
        count: cnt,
      }));

    return [
      { id: 'all', label: 'All Verified Scores', query: '', count: tabs.length },
      ...topGenres,
      {
        id: 'electric',
        label: 'Electric & Bass',
        query: 'electric',
        count: count(
          (t) =>
            t.instruments?.some(
              (i) => i.toLowerCase().includes('electric') || i.toLowerCase().includes('bass'),
            ) ?? false,
        ),
      },
      {
        id: 'beginner',
        label: 'Beginner-Friendly',
        query: 'beginner',
        count: count((t) => t.difficulty === 'Beginner'),
      },
      {
        id: 'uploads',
        label: 'User Uploads',
        query: 'local',
        count: count((t) => t.source === 'local'),
      },
    ];
  }, [tabs]);

  const topComposers = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of tabs) {
      const name = t.composer || t.artist;
      if (!name) continue;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [tabs]);

  // Curated cross-dataset highlights (originals + Mutopia + GuitarSet)
  const featuredMix = useMemo(() => {
    const orig = tabs.filter((t) => t.dataset === 'OpenTab Originals').slice(0, 2);
    const mutopia = tabs.filter((t) => t.dataset === 'Mutopia Project').slice(0, 3);
    const gset = tabs.filter((t) => t.dataset === 'GuitarSet').slice(0, 3);
    const combined = [...orig, ...mutopia, ...gset];
    return combined.length > 0 ? combined : tabs.slice(0, 8);
  }, [tabs]);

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

  const openSongDetail = (tabId: string) => {
    setDetailTabId(tabId);
    setRoute('song');
  };

  const jumpToLibraryQuery = (q: string) => {
    setSearchQuery(q);
    setRoute('library');
  };

  return (
    <div
      data-testid="home-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-5xl space-y-8 pb-12">
        {/* Hero Strip: Continue Practicing + Real Library & Practice Metrics */}
        <section className="grid gap-6 border-b border-[var(--border-subtle)] pb-7 lg:grid-cols-3">
          <div className="flex flex-col justify-between lg:col-span-2">
            <div>
              <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--accent)]">
                {t('home.continuePracticing')}
              </span>

              {continueTab ? (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => openSongDetail(continueTab.id)}
                    className="text-left text-2xl font-semibold tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
                  >
                    {continueTab.title}
                  </button>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {continueTab.artist}
                    {continueTab.genre ? ` · ${continueTab.genre}` : ''}
                    <span className="mx-1.5 text-[var(--text-muted)]">·</span>
                    <span className="font-mono text-[var(--text-muted)]">
                      {continueTab.tempo} BPM · {continueTab.tuningLabel} ·{' '}
                      {continueTab.licenseSpdx ?? continueTab.format.toUpperCase()} ·{' '}
                      {masteryLabel(continueTab.practiceStatus)}
                    </span>
                  </p>
                </div>
              ) : (
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  {t('home.subtitle')}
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
                  {t('home.openPlayer')}
                </Button>
              )}
              <Button variant="default" onClick={onOpenImportPicker}>
                <Upload className="h-3.5 w-3.5" />
                {t('home.importTab')}
              </Button>
              <Button variant="default" onClick={() => setRoute('tools')}>
                <Sliders className="h-3.5 w-3.5" />
                {t('nav.tools')}
              </Button>
            </div>
          </div>

          {/* Live Library & Practice Telemetry */}
          <div className="flex flex-col justify-between border-t border-[var(--border-subtle)] pt-5 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
            <div>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                  Open Library &amp; Progress
                </span>
                <button
                  type="button"
                  onClick={() => setRoute('practice')}
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
                >
                  Dashboard <ArrowRight className="h-3 w-3" />
                </button>
              </div>

              <div className="mt-4 grid grid-cols-3 divide-x divide-[var(--border-subtle)]">
                <div className="pr-3">
                  <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                    <Database className="h-3 w-3" /> Scores
                  </div>
                  <p
                    data-testid="home-total-scores"
                    className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums"
                  >
                    {realStats.totalScores}
                  </p>
                </div>
                <div className="px-3">
                  <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                    <Clock className="h-3 w-3" /> Week
                  </div>
                  <p className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
                    {analytics.weekMinutes}m
                  </p>
                </div>
                <div className="pl-3">
                  <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                    <Flame className="h-3 w-3 text-[var(--accent)]" /> Streak
                  </div>
                  <p className="mt-1 font-mono text-xl font-semibold text-[var(--text-primary)] tabular-nums">
                    {analytics.currentStreakDays}d
                  </p>
                </div>
              </div>
            </div>

            <p className="mt-4 text-[11px] leading-relaxed text-[var(--text-muted)]">
              {realStats.composersCount} composers/artists · {realStats.genresCount} genres
              {realStats.voicingsCount > 0
                ? ` · ${realStats.voicingsCount.toLocaleString()} chord voicings`
                : ''}
            </p>
          </div>
        </section>

        {/* Browse Categories (Spotify-inspired Editorial Index) */}
        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Discover by Category
            </h2>
            <button
              type="button"
              onClick={() => jumpToLibraryQuery('')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              Browse Full Catalog ({realStats.totalScores}) <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {curatedShelves.map((shelf) => (
              <button
                key={shelf.id}
                type="button"
                onClick={() => jumpToLibraryQuery(shelf.query)}
                className="flex items-center justify-between rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]/60 cursor-pointer"
              >
                <span className="truncate text-xs font-medium text-[var(--text-primary)]">
                  {shelf.label}
                </span>
                <span className="ml-2 font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                  {shelf.count}
                </span>
              </button>
            ))}
          </div>
        </section>

        {/* Artists & Composers Strip */}
        <section>
          <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
            Artists &amp; Composers
          </h2>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {topComposers.map(([name, count]) => (
              <button
                key={name}
                type="button"
                onClick={() => jumpToLibraryQuery(name)}
                className="inline-flex items-center gap-1.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <span className="font-medium text-[var(--text-primary)]">{name}</span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">{count}</span>
              </button>
            ))}
          </div>
        </section>

        {/* Curated Cross-Dataset Repertoire Table */}
        <section>
          <div className="flex items-baseline justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                Featured Open Repertoire
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                Verified open-licensed pieces across OpenTab Originals, Mutopia Project, and GuitarSet
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToLibraryQuery('')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              See all <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {featuredMix.map((tab) => (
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
                      onClick={() => openSongDetail(tab.id)}
                      className="truncate text-left text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
                    >
                      {tab.title}
                    </button>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                      <span>{tab.composer || tab.artist}</span>
                      {tab.genre && (
                        <>
                          <span>·</span>
                          <span>{tab.genre}</span>
                        </>
                      )}
                      {tab.dataset && (
                        <>
                          <span>·</span>
                          <span>{tab.dataset}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                  <span className="hidden text-[var(--text-muted)] sm:inline">
                    {tab.difficulty ?? 'Intermediate'}
                  </span>
                  <span>{tab.tempo} BPM</span>
                  <span className="hidden w-20 text-right text-[10px] text-[var(--text-muted)] md:inline">
                    {tab.licenseSpdx ?? tab.format.toUpperCase()}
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
                Songs you open in the player build your quick-resume list here automatically.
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
                pushToast({
                  title: `Created collection "${newColName.trim()}"`,
                  variant: 'success',
                });
                setNewColName('');
              }}
            >
              <input
                type="text"
                value={newColName}
                onChange={(e) => setNewColName(e.target.value)}
                placeholder="New collection (e.g. Classical Set, Jazz Study)…"
                className="h-8 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
              <Button type="submit" size="md">
                <FolderPlus className="h-3.5 w-3.5" />
                Create
              </Button>
            </form>

            {collections.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                Group open-library songs and local uploads into practice setlists—persisted locally.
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
