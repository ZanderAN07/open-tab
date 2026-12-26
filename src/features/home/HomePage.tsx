import { useMobileDiscovery } from '@/hooks/useMobilePortrait';
import { Songs } from '@/features/library/MobileSongs';
import { useBookStore } from '@/stores/bookStore';
import { localizeCatalogEntry, makeProgressKey, resolveBookAssetUrl } from '@/services/bookService';
import { playFromLibrary } from '@/features/player/playFromLibrary';
import { ArrowRight, BookOpen, FolderPlus, Music, Play, Sliders, Star, Upload } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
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
  const { t, masteryLabel, isZh, language } = useTranslation();
  const {
    catalog,
    initBooksCatalog,
    selectBook,
    activeStudy,
    progress,
    zhOverlaysByBook,
    ensureBookLocalization,
  } = useBookStore();
  useEffect(() => {
    void initBooksCatalog();
  }, [initBooksCatalog]);
  useEffect(() => {
    if (isZh) for (const book of catalog) void ensureBookLocalization(book.id, language);
  }, [isZh, language, catalog, ensureBookLocalization]);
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
      {
        id: 'all',
        label: isZh ? '全部曲谱' : 'All Verified Scores',
        query: '',
        count: tabs.length,
      },
      ...topGenres,
      {
        id: 'electric',
        label: isZh ? '电吉他和贝斯' : 'Electric & Bass',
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
        label: isZh ? '适合新手' : 'Beginner-Friendly',
        query: 'beginner',
        count: count((t) => t.difficulty === 'Beginner'),
      },
      {
        id: 'uploads',
        label: isZh ? '本地导入' : 'User Uploads',
        query: 'local',
        count: count((t) => t.source === 'local'),
      },
    ];
  }, [tabs, isZh]);

  const topComposers = useMemo(() => {
    const counts = new Map<string, number>();
    for (const t of tabs) {
      const name = t.composer || t.artist;
      if (!name) continue;
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8);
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

  const study =
    activeStudy && activeTabId === `book:${activeStudy.bookId}:${activeStudy.exercise.id}`
      ? activeStudy
      : null;
  const overlay = isZh && study ? zhOverlaysByBook[study.bookId] : null;
  const feature =
    study && activeTabId
      ? {
          id: activeTabId,
          title: overlay?.exercises?.[study.exercise.id]?.title || study.exercise.title,
          artist: overlay?.title || study.bookTitle,
          tempo: study.exercise.targetBpm,
          tuningLabel: study.exercise.tuning,
          practiceStatus:
            progress[makeProgressKey(study.bookId, study.exercise.id)]?.mastery ?? 'not_started',
          genre: '',
        }
      : continueTab;
  const openBook = (id: string | null) => {
    void selectBook(id);
    setRoute('books');
  };
  if (useMobileDiscovery()) {
    const picks = Array.from(
      new Set([
        ...['All Along the Watchtower', 'Eruption', 'Stairway to Heaven'].flatMap((title) =>
          tabs.filter((t) => t.title.toLowerCase() === title.toLowerCase()),
        ),
        ...recentTabs,
        ...tabs,
      ]),
    ).slice(0, 6);
    return (
      <div data-testid="home-page" className="discovery song-home">
        {feature && (
          <div className="resume-card">
            <small>{isZh ? '继续练习' : 'Continue practicing'}</small>
            <h1>{feature.title}</h1>
            <p>
              <span>{feature.artist}</span>
              <span>
                {' '}
                · {feature.tuningLabel} · {feature.tempo} BPM
              </span>
            </p>
            <div>
              <button className="song-primary" onClick={() => playFromLibrary(feature.id)}>
                <Play size={15} fill="currentColor" />
                {isZh ? '继续播放' : 'Play'}
              </button>
              <button onClick={() => jumpToLibraryQuery('')}>
                {isZh ? '换一首' : 'Browse'} <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
        <button className="file-strip" onClick={onOpenImportPicker}>
          <Upload size={16} />
          {isZh ? '打开本地 Guitar Pro / MusicXML 文件' : 'Open Guitar Pro / MusicXML file'}
        </button>
        <div className="discovery-heading">
          <h2>{isZh ? '书籍学习' : 'Workbooks'}</h2>
          <button onClick={() => openBook(null)}>
            {isZh ? '全部' : 'All'} <ArrowRight size={14} />
          </button>
        </div>
        <div className="book-rail" data-testid="mobile-workbooks">
          {catalog.map((raw) => {
            const entry = isZh ? localizeCatalogEntry(raw, zhOverlaysByBook[raw.id]) : raw;
            return (
              <button key={entry.id} onClick={() => openBook(entry.id)}>
                <img src={resolveBookAssetUrl(entry.coverUrl)} alt="" />
                <span>
                  <small>
                    {entry.exerciseCount} {isZh ? '个练习' : 'exercises'}
                  </small>
                  <strong>{entry.title}</strong>
                </span>
              </button>
            );
          })}
        </div>
        <div className="discovery-heading">
          <h2>{isZh ? '精选曲目' : 'Quick picks'}</h2>
          <button onClick={() => jumpToLibraryQuery('')}>
            {isZh ? '查看全部 ' + tabs.length + ' 首' : 'All ' + tabs.length + ' songs'}{' '}
            <ArrowRight size={14} />
          </button>
        </div>
        <Songs tabs={picks} />
        <h3>{isZh ? '音乐人' : 'Artists'}</h3>
        <div className="song-rail">
          {topComposers.map(([name]) => (
            <button key={name} onClick={() => jumpToLibraryQuery(name)}>
              {name}
            </button>
          ))}
        </div>
        <h3>{isZh ? '风格' : 'Genres'}</h3>
        <div className="song-rail">
          {curatedShelves
            .filter((c) => c.id.startsWith('genre-'))
            .map((c) => (
              <button key={c.id} onClick={() => jumpToLibraryQuery(c.label)}>
                {c.label}
              </button>
            ))}
        </div>
      </div>
    );
  }
  return (
    <div
      data-testid="home-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-5xl space-y-6 pb-12">
        <section className="home-hero">
          <div>
            <p className="eyebrow">{t('home.continuePracticing')}</p>
            {feature ? (
              <>
                <h1
                  className="editorial mt-2"
                  lang={/\p{Script=Han}/u.test(feature.title) ? 'zh-CN' : 'en'}
                >
                  <button
                    className="cursor-pointer text-left hover:text-[var(--accent)]"
                    onClick={() => (study ? openBook(study.bookId) : openSongDetail(feature.id))}
                  >
                    {feature.title}
                  </button>
                </h1>
                <p className="mt-2 text-sm text-[var(--text-secondary)]">
                  {feature.artist}
                  {feature.genre && ' · ' + feature.genre}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-[var(--text-secondary)]">
                  <span>{feature.tuningLabel}</span> · <span>{feature.tempo} BPM</span> ·
                  <span className="inline-flex items-center gap-2">
                    <span className="mastery-steps" aria-hidden>
                      {['learning', 'practicing', 'comfortable', 'mastered'].map((step, i) => (
                        <i
                          key={step}
                          data-done={
                            i <
                            [
                              'not_started',
                              'learning',
                              'practicing',
                              'comfortable',
                              'mastered',
                            ].indexOf(feature.practiceStatus)
                          }
                        />
                      ))}
                    </span>
                    {masteryLabel(feature.practiceStatus)}
                  </span>
                </div>
              </>
            ) : (
              <p>{t('home.subtitle')}</p>
            )}
            <div className="mt-4 flex items-center gap-3">
              {feature && (
                <Button
                  variant="accent"
                  className="h-10 rounded-full px-6 text-sm"
                  onClick={() => playFromLibrary(feature.id)}
                  data-testid="home-continue-button"
                >
                  <Play size={15} className="fill-current" />
                  {t('transport.play')}
                </Button>
              )}
              <Button variant="ghost" onClick={() => setRoute('tools')}>
                <Sliders size={14} />
                {t('nav.tools')}
              </Button>
            </div>
          </div>
          <button className="quick-drop" onClick={onOpenImportPicker}>
            <Upload size={19} strokeWidth={1.7} />
            <strong>{isZh ? '拖放乐谱到这里' : 'Drop a score here'}</strong>
            <span>{isZh ? '文件仅保存在本机' : 'Files stay on this device.'}</span>
            <span className="file-formats">
              {['GP3', 'GP4', 'GP5', 'GPX', 'GP', 'MusicXML'].map((format) => (
                <span key={format}>{format}</span>
              ))}
            </span>
            <b>
              {t('home.importTab')} <ArrowRight size={14} />
            </b>
          </button>
        </section>
        <div className="practice-stats">
          <button onClick={() => setRoute('library')}>
            <b data-testid="home-total-scores">{realStats.totalScores}</b>{' '}
            {isZh ? '首曲谱' : 'scores'}
          </button>
          <span>
            {realStats.composersCount} {isZh ? '位音乐人' : 'artists'}
          </span>
          <span>
            {realStats.genresCount} {isZh ? '种风格' : 'genres'}
          </span>
          {realStats.voicingsCount > 0 && (
            <span>
              {realStats.voicingsCount.toLocaleString()} {isZh ? '种和弦指法' : 'chord voicings'}
            </span>
          )}
          <button onClick={() => setRoute('practice')}>
            {analytics.weekMinutes} {isZh ? '分钟 · 本周' : 'min this week'} ·{' '}
            {analytics.currentStreakDays}
            {isZh ? ' 天连续练习' : ' day streak'} <ArrowRight size={13} />
          </button>
        </div>
        <section>
          <div className="flex items-center justify-between">
            <h2 className="editorial study-heading">{t('books.title')}</h2>
            <button
              className="flex items-center gap-2 text-xs text-[var(--accent)] cursor-pointer"
              onClick={() => openBook(null)}
            >
              <BookOpen size={15} />
              {isZh ? '全部书籍' : 'All books'}
              <ArrowRight size={14} />
            </button>
          </div>
          <div className="home-books">
            {catalog.map((raw) => {
              const entry = isZh ? localizeCatalogEntry(raw, zhOverlaysByBook[raw.id]) : raw;
              return (
                <button key={entry.id} onClick={() => openBook(entry.id)}>
                  <img src={resolveBookAssetUrl(entry.coverUrl)} alt="" />
                  <span>
                    <small>
                      {entry.exerciseCount} {isZh ? '个练习' : 'exercises'}
                    </small>
                    <strong>{entry.title}</strong>
                    <span>{entry.difficulty}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
        {/* Browse Categories (Spotify-inspired Editorial Index) */}
        <section>
          <div className="flex items-baseline justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {isZh ? '按类别探索' : 'Discover by Category'}
            </h2>
            <button
              type="button"
              onClick={() => jumpToLibraryQuery('')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              {isZh ? '浏览全部' : 'Browse Full Catalog'} ({realStats.totalScores}){' '}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {curatedShelves.map((shelf) => (
              <button
                key={shelf.id}
                type="button"
                onClick={() => jumpToLibraryQuery(shelf.query)}
                className="flex items-center justify-between border-b border-[var(--border-subtle)] px-1 py-2.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--bg-elevated)]/60 cursor-pointer"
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
            {isZh ? '音乐人与作曲家' : 'Artists & Composers'}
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
                {isZh ? '精选曲目' : 'Featured repertoire'}
              </h2>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {isZh ? '来自你的曲库' : 'From your library'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => jumpToLibraryQuery('')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              {isZh ? '查看全部' : 'See all'} <ArrowRight className="h-3.5 w-3.5" />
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
                    <Star className="h-3.5 w-3.5" fill={tab.isFavorite ? 'currentColor' : 'none'} />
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
              {isZh ? '最近播放' : 'Recently Played'}
            </h2>
            {recentTabs.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                {isZh
                  ? '你打开的曲谱会自动保存在这里。'
                  : 'Songs you open in the player build your quick-resume list here automatically.'}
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
                {isZh ? '个人曲集' : 'Personal Collections'}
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
                placeholder={isZh ? '新建曲集…' : 'New collection…'}
                className="h-8 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)] focus:border-[var(--border-strong)] focus:outline-none"
              />
              <Button type="submit" size="md">
                <FolderPlus className="h-3.5 w-3.5" />
                {isZh ? '创建' : 'Create'}
              </Button>
            </form>

            {collections.length === 0 ? (
              <p className="mt-3 text-xs leading-relaxed text-[var(--text-muted)]">
                {isZh
                  ? '将曲库和本机导入的曲目整理成练习歌单，保存在本机。'
                  : 'Group open-library songs and local uploads into practice setlists—persisted locally.'}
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
