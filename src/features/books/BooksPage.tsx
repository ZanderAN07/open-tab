import { useMobileDiscovery } from '@/hooks/useMobilePortrait';
import {
  ArrowLeft,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
  Loader2,
  Play,
  Search,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/i18n/useTranslation';
import {
  computeBookProgress,
  computeChapterProgress,
  localizeBook,
  localizeCatalogEntry,
  makeProgressKey,
  resolveBookAssetUrl,
} from '@/services/bookService';
import { useBookStore } from '@/stores/bookStore';
import type { BookExerciseType, CuratedBook } from '@/types/books';
import type { PracticeStatus } from '@/types/library';
import { cn } from '@/utils/cn';

function MasteryDot({ status }: { status: PracticeStatus }) {
  if (status === 'mastered') {
    return <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />;
  }
  if (status === 'not_started') {
    return <Circle className="h-3.5 w-3.5 shrink-0 text-[var(--border-strong)]" />;
  }
  return (
    <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
      <span className="h-2 w-2 rounded-full bg-[var(--warning)]" />
    </span>
  );
}

export function BooksPage() {
  const mobile = useMobileDiscovery();
  const { t, masteryLabel, language } = useTranslation();
  const catalog = useBookStore((s) => s.catalog);
  const booksById = useBookStore((s) => s.booksById);
  const zhOverlaysByBook = useBookStore((s) => s.zhOverlaysByBook);
  const selectedBookId = useBookStore((s) => s.selectedBookId);
  const progress = useBookStore((s) => s.progress);
  const isLoadingCatalog = useBookStore((s) => s.isLoadingCatalog);
  const isLoadingExercise = useBookStore((s) => s.isLoadingExercise);
  const error = useBookStore((s) => s.error);

  const initBooksCatalog = useBookStore((s) => s.initBooksCatalog);
  const ensureBookLocalization = useBookStore((s) => s.ensureBookLocalization);
  const selectBook = useBookStore((s) => s.selectBook);
  const openExercise = useBookStore((s) => s.openExercise);
  const continueBook = useBookStore((s) => s.continueBook);

  const [collapsedChapters, setCollapsedChapters] = useState<Record<string, boolean>>({});
  const [masteryFilter, setMasteryFilter] = useState<'all' | 'not_started' | 'in_progress' | 'mastered'>('all');
  const [techniqueFilter, setTechniqueFilter] = useState<string>('all');
  const [query, setQuery] = useState('');

  useEffect(() => {
    void initBooksCatalog();
  }, [initBooksCatalog]);

  useEffect(() => {
    if (language === 'zh-CN') {
      for (const entry of catalog) {
        void ensureBookLocalization(entry.id, language);
      }
      if (selectedBookId) {
        void ensureBookLocalization(selectedBookId, language);
      }
    }
  }, [language, catalog, selectedBookId, ensureBookLocalization]);

  const typeLabel = (type: BookExerciseType) => t(`books.type.${type}`);

  const rawActiveBook: CuratedBook | null = selectedBookId ? (booksById[selectedBookId] ?? null) : null;
  const activeBook: CuratedBook | null = useMemo(() => {
    if (!rawActiveBook) return null;
    if (language !== 'zh-CN') return rawActiveBook;
    return localizeBook(rawActiveBook, zhOverlaysByBook[rawActiveBook.id]);
  }, [rawActiveBook, language, zhOverlaysByBook]);

  const availableTechniques = useMemo(() => {
    if (!activeBook) return [];
    const set = new Set<string>();
    for (const ch of activeBook.chapters) {
      for (const ex of ch.exercises) {
        for (const tech of ex.techniques) set.add(tech);
      }
    }
    return [...set].sort((a, b) => a.localeCompare(b));
  }, [activeBook]);

  const filteredChapters = useMemo(() => {
    if (!activeBook) return [];
    const q = query.trim().toLowerCase();
    return activeBook.chapters
      .map((ch) => {
        const exercises = ch.exercises.filter((ex) => {
          const prog = progress[makeProgressKey(activeBook.id, ex.id)];
          const st = prog?.mastery ?? 'not_started';
          if (masteryFilter === 'not_started' && st !== 'not_started') return false;
          if (masteryFilter === 'mastered' && st !== 'mastered') return false;
          if (masteryFilter === 'in_progress' && (st === 'not_started' || st === 'mastered')) {
            return false;
          }
          if (techniqueFilter !== 'all' && !ex.techniques.includes(techniqueFilter)) return false;
          if (q) {
            const hay = `${ex.title} ${ex.focus} ${ex.tuning} ${ex.techniques.join(' ')} ${ch.title}`.toLowerCase();
            return hay.includes(q);
          }
          return true;
        });
        return { ...ch, exercises };
      })
      .filter((ch) => ch.exercises.length > 0);
  }, [activeBook, masteryFilter, techniqueFilter, query, progress]);

  const toggleChapter = (chapterId: string) => {
    setCollapsedChapters((prev) => ({ ...prev, [chapterId]: !prev[chapterId] }));
  };

  // ==================== VIEW 2: BOOK OUTLINE (CHAPTERS & EXERCISES) ====================
  if (activeBook) {
    const bookStats = computeBookProgress(activeBook, progress);

    return (
      <div
        data-testid="book-outline-view" data-phone-books={mobile || undefined}
        className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
      >
        <div className="mx-auto max-w-5xl space-y-6 pb-12">
          {/* Top Breadcrumb */}
          <button
            type="button"
            onClick={() => {
              void selectBook(null);
              setMasteryFilter('all');
              setTechniqueFilter('all');
              setQuery('');
            }}
            data-testid="books-back-to-catalog"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            {t('books.allBooks')}
          </button>

          {/* Editorial Book Header */}
          <section className="flex flex-col gap-5 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-start">
            <img
              src={resolveBookAssetUrl(activeBook.coverUrl)}
              alt={`${activeBook.title} cover`}
              className="aspect-[16/21] w-28 shrink-0 rounded-md border border-[var(--border-subtle)] object-cover shadow-sm"
            />
            <div className="min-w-0 flex-1 space-y-2.5">
              <div className="flex flex-wrap items-center gap-2 font-mono text-[10.5px] text-[var(--text-muted)]">
                <span>{activeBook.difficulty}</span>
                <span>·</span>
                <span>
                  {t('books.chaptersCount', {
                    chapters: activeBook.chapterCount,
                    exercises: activeBook.exerciseCount,
                  })}
                </span>
                <span>·</span>
                <span>{activeBook.author}</span>
              </div>
              <h1 className="editorial page-title">
                {activeBook.title}
              </h1>
              <p className="max-w-3xl text-xs leading-relaxed text-[var(--text-secondary)]">
                {activeBook.description}
              </p>

              {/* Progress Bar + Continue CTA */}
              <div className="flex flex-wrap items-center gap-4 pt-1">
                <Button
                  variant="accent"
                  size="sm"
                  disabled={isLoadingExercise}
                  onClick={() => void continueBook(activeBook.id)}
                  data-testid="book-continue-study-btn"
                >
                  {isLoadingExercise ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5 fill-current" />
                  )}
                  {t('books.continueStudy')}
                </Button>

                <div className="min-w-[180px] flex-1 max-w-xs space-y-1">
                  <div className="flex justify-between font-mono text-[10.5px] tabular-nums">
                    <span className="text-[var(--text-secondary)]">
                      {t('books.masteredProgress', {
                        mastered: bookStats.mastered,
                        total: bookStats.total,
                      })}
                    </span>
                    <span className="text-[var(--accent)]">{bookStats.percent}%</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                    <div
                      style={{ width: `${bookStats.percent}%` }}
                      className="h-full bg-[var(--accent)] transition-[width] duration-200"
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {error && (
            <div className="rounded-md border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-3 text-xs text-[var(--danger)]">
              {error}
            </div>
          )}

          {/* Quiet Filter Bar */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative min-w-[200px] flex-1">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                data-testid="book-exercise-search"
                placeholder={t('books.searchPlaceholder')}
                className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-8 pr-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filter by mastery status"
              value={masteryFilter}
              onChange={(e) =>
                setMasteryFilter(
                  e.target.value as 'all' | 'not_started' | 'in_progress' | 'mastered',
                )
              }
              data-testid="book-mastery-filter"
              className="h-8 min-w-[132px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] cursor-pointer"
            >
              <option value="all">{t('books.allMastery')}</option>
              <option value="not_started">{masteryLabel('not_started')}</option>
              <option value="in_progress">{t('books.inProgress')}</option>
              <option value="mastered">{masteryLabel('mastered')}</option>
            </select>

            <select
              aria-label="Filter by guitar technique"
              value={techniqueFilter}
              onChange={(e) => setTechniqueFilter(e.target.value)}
              data-testid="book-technique-filter"
              className="h-8 min-w-[164px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-primary)] cursor-pointer"
            >
              <option value="all">{t('books.allTechniques')}</option>
              {availableTechniques.map((tech) => (
                <option key={tech} value={tech}>
                  {tech}
                </option>
              ))}
            </select>
          </div>

          {/* Collapsible Chapter & Exercise List */}
          {filteredChapters.length === 0 ? (
            <div className="py-12 text-center text-xs text-[var(--text-muted)]">
              {t('books.noFilterMatches')}
            </div>
          ) : (
            <div className="space-y-5">
              {filteredChapters.map((chapter) => {
                const isCollapsed = Boolean(collapsedChapters[chapter.id]);
                const originalChapter =
                  activeBook.chapters.find((c) => c.id === chapter.id) ?? chapter;
                const chStats = computeChapterProgress(activeBook.id, originalChapter, progress);

                return (
                  <section
                    key={chapter.id}
                    data-testid={`book-chapter-${chapter.id}`}
                    className="border-t border-[var(--border-subtle)] pt-4"
                  >
                    <button
                      type="button"
                      onClick={() => toggleChapter(chapter.id)}
                      aria-expanded={!isCollapsed}
                      className="flex w-full items-start justify-between gap-4 text-left cursor-pointer"
                    >
                      <div className="flex min-w-0 items-start gap-2">
                        {isCollapsed ? (
                          <ChevronRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                        ) : (
                          <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)]" />
                        )}
                        <div className="min-w-0">
                          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
                            {chapter.title}
                          </h2>
                          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                            {chapter.summary}
                          </p>
                        </div>
                      </div>
                      <span className="shrink-0 font-mono text-[11px] text-[var(--text-secondary)] tabular-nums">
                        {t('books.masteredProgress', {
                          mastered: chStats.mastered,
                          total: chStats.total,
                        })}
                      </span>
                    </button>

                    {!isCollapsed && (
                      <div className="mt-3 space-y-3">
                        {/* Chapter Theory Primer (Overview + Key Concepts) */}
                        {(chapter.overview || (chapter.keyConcepts && chapter.keyConcepts.length > 0)) && (
                          <div
                            data-testid={`book-chapter-primer-${chapter.id}`}
                            className="space-y-2 border-l-2 border-[var(--border-strong)] pl-3.5 text-xs"
                          >
                            {chapter.overview && (
                              <p className="max-w-3xl leading-relaxed text-[var(--text-secondary)]">
                                {chapter.overview}
                              </p>
                            )}
                            {chapter.keyConcepts && chapter.keyConcepts.length > 0 && (
                              <ul className="grid gap-1 text-[11.5px] leading-relaxed text-[var(--text-muted)] sm:grid-cols-2 sm:gap-x-6">
                                {chapter.keyConcepts.map((concept) => (
                                  <li key={concept} className="flex items-start gap-1.5">
                                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[var(--accent)]" />
                                    <span>{concept}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        )}

                        <div className="divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                        {chapter.exercises.map((ex) => {
                          const prog = progress[makeProgressKey(activeBook.id, ex.id)];
                          const status = prog?.mastery ?? 'not_started';
                          const bestBpm = prog?.bestBpm ?? 0;

                          return (
                            <button
                              key={ex.id}
                              type="button"
                              onClick={() => void openExercise(activeBook.id, ex.id)}
                              data-testid={`book-exercise-row-${ex.id}`}
                              className="group flex w-full items-center justify-between gap-3 px-2 py-2.5 text-left transition-colors hover:bg-[var(--bg-surface)] cursor-pointer"
                            >
                              {mobile ? <>
                                <span className="exercise-index">{String(ex.order).padStart(2,'0')}</span>
                                <span className="exercise-copy"><strong>{ex.title}</strong>
                                  <small>{ex.techniques.find(t=>t!==ex.tuning) || ex.tuning} · {ex.targetBpm} BPM</small>
                                </span>
                                <span className="exercise-progress"><MasteryDot status={status}/>{masteryLabel(status)}</span>
                              </> : <>
                              <div className="flex min-w-0 flex-1 items-center gap-3">
                                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md bg-[var(--bg-elevated)] font-mono text-[11px] text-[var(--text-secondary)] transition-colors group-hover:bg-[var(--accent)] group-hover:text-white">
                                  <span className="group-hover:hidden">
                                    {String(ex.order).padStart(2, '0')}
                                  </span>
                                  <Play className="hidden h-3 w-3 translate-x-[0.5px] fill-current group-hover:block" />
                                </span>

                                <div className="min-w-0 flex-1">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="truncate text-xs font-semibold text-[var(--text-primary)] group-hover:text-[var(--accent)]">
                                      {ex.title}
                                    </span>
                                    <span
                                      className={cn(
                                        'rounded px-1.5 py-0.5 font-mono text-[9.5px] uppercase',
                                        ex.type === 'etude'
                                          ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                                          : 'bg-[var(--bg-elevated)] text-[var(--text-muted)]',
                                      )}
                                    >
                                      {typeLabel(ex.type)}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 flex flex-wrap items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                                    <span className="font-mono text-[10.5px] text-[var(--text-secondary)]">
                                      {ex.tuning}
                                    </span>
                                    {ex.techniques.some(
                                      (t) => t.toLowerCase() !== ex.tuning.toLowerCase(),
                                    ) && (
                                      <>
                                        <span>·</span>
                                        <span className="truncate">
                                          {ex.techniques
                                            .filter(
                                              (t) => t.toLowerCase() !== ex.tuning.toLowerCase(),
                                            )
                                            .join(' · ')}
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              <div className="flex shrink-0 items-center gap-4 text-xs">
                                <span className="hidden font-mono text-[11px] text-[var(--text-secondary)] tabular-nums sm:inline">
                                  {bestBpm > 0 ? `${bestBpm}` : '—'} / {ex.targetBpm} BPM
                                </span>
                                <span className="inline-flex w-24 items-center justify-end gap-1.5 text-[11px] text-[var(--text-secondary)]">
                                  <MasteryDot status={status} />
                                  <span className="truncate">{masteryLabel(status)}</span>
                                </span>
                              </div>
                              </>}
                            </button>
                          );
                        })}
                        </div>
                      </div>
                    )}
                  </section>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }

  // ==================== VIEW 1: CURATED BOOKS CATALOG ====================
  return (
    <div
      data-testid="books-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-5xl space-y-6 pb-12">
        <div>
          <h1 className="editorial page-title">
            {t('books.title')}
          </h1>
          <p className="mt-0.5 text-xs text-[var(--text-muted)]">
            {t('books.subtitle')}
          </p>
        </div>

        {isLoadingCatalog ? (
          <div className="flex items-center gap-2 py-12 text-xs text-[var(--text-muted)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent)]" />
            {t('books.loading')}
          </div>
        ) : catalog.length === 0 ? (
          <div className="border-t border-[var(--border-subtle)] py-12 text-center text-xs text-[var(--text-muted)]">
            {t('books.empty')}
          </div>
        ) : (
          <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
            {catalog.map((rawEntry) => {
              const entry =
                language === 'zh-CN'
                  ? localizeCatalogEntry(rawEntry, zhOverlaysByBook[rawEntry.id])
                  : rawEntry;
              const fullBook = booksById[entry.id];
              const stats = fullBook
                ? computeBookProgress(fullBook, progress)
                : { total: entry.exerciseCount, mastered: 0, inProgress: 0, percent: 0 };

              return (
                <article
                  key={entry.id}
                  data-testid={`book-card-${entry.id}`}
                  className="workbook"
                >
                  <button
                    type="button"
                    onClick={() => void selectBook(entry.id)}
                    className="shrink-0 self-start text-left cursor-pointer"
                  >
                    <img
                      src={resolveBookAssetUrl(entry.coverUrl)}
                      alt={`${entry.title} cover`}
                      className="workbook-art"
                    />
                  </button>

                  <div className="workbook-info">
                    <div className="workbook-meta">
                      <span>{entry.difficulty}</span>
                      <span>·</span>
                      <span>
                        {t('books.chaptersCount', {
                          chapters: entry.chapterCount,
                          exercises: entry.exerciseCount,
                        })}
                      </span>
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={() => void selectBook(entry.id)}
                        data-testid={`open-book-${entry.id}`}
                        className="text-left text-base font-semibold tracking-tight text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        {entry.title}
                      </button>
                      <p className="text-xs text-[var(--text-secondary)]">{entry.subtitle}</p>
                    </div>

                    <p className="workbook-description">{entry.description}</p>

                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {entry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="rounded bg-[var(--bg-elevated)] px-2 py-0.5 text-[10.5px] text-[var(--text-secondary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="workbook-actions">
                    <Button
                      variant="accent"
                      size="sm"
                      disabled={isLoadingExercise}
                      onClick={() => void continueBook(entry.id)}
                      data-testid={`continue-book-${entry.id}`}
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      {stats.mastered > 0 || stats.inProgress > 0
                        ? t('books.continueStudy')
                        : t('books.startWorkbook')}
                    </Button>

                    <Button
                      variant="default"
                      size="sm"
                      onClick={() => void selectBook(entry.id)}
                      data-testid={`browse-book-${entry.id}`}
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      {t('books.browseChapters')}
                    </Button>

                    <div className="workbook-progress space-y-1">
                      <div className="flex justify-between font-mono text-[10.5px] tabular-nums">
                        <span className="text-[var(--text-secondary)]">
                          {t('books.masteredProgress', {
                            mastered: stats.mastered,
                            total: stats.total,
                          })}
                        </span>
                        <span className="text-[var(--accent)]">{stats.percent}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                        <div
                          style={{ width: `${stats.percent}%` }}
                          className="h-full bg-[var(--accent)] transition-[width] duration-200"
                        />
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
