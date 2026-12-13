import {
  ArrowLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Circle,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from '@/i18n/useTranslation';
import {
  computeBookProgress,
  computeChapterProgress,
  localizeBook,
  makeProgressKey,
} from '@/services/bookService';
import { useBookStore } from '@/stores/bookStore';
import { useUiStore } from '@/stores/uiStore';
import type { PracticeStatus } from '@/types/library';
import { cn } from '@/utils/cn';

function StatusMarker({ status, isActive }: { status: PracticeStatus; isActive: boolean }) {
  if (status === 'mastered') {
    return <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />;
  }
  if (status === 'not_started') {
    return (
      <Circle
        className={cn(
          'h-3 w-3 shrink-0',
          isActive ? 'text-[var(--accent)]' : 'text-[var(--border-strong)]',
        )}
      />
    );
  }
  return (
    <span className="flex h-3.5 w-3.5 shrink-0 items-center justify-center">
      <span className="h-2 w-2 rounded-full bg-[var(--warning)]" />
    </span>
  );
}

interface BookOutlineSidebarProps {
  /** When rendered as a full-width mobile pane instead of the 256px desktop sidebar */
  fullWidth?: boolean;
  onSelectExercise?: () => void;
}

export function BookOutlineSidebar({ fullWidth = false, onSelectExercise }: BookOutlineSidebarProps) {
  const { t, language } = useTranslation();
  const activeStudy = useBookStore((s) => s.activeStudy);
  const booksById = useBookStore((s) => s.booksById);
  const zhOverlaysByBook = useBookStore((s) => s.zhOverlaysByBook);
  const progress = useBookStore((s) => s.progress);
  const openExercise = useBookStore((s) => s.openExercise);
  const selectBook = useBookStore((s) => s.selectBook);
  const ensureBookLocalization = useBookStore((s) => s.ensureBookLocalization);

  const setRoute = useUiStore((s) => s.setRoute);

  const [collapsedAt, setCollapsedAt] = useState<Record<string, string | undefined>>({});
  const activeItemRef = useRef<HTMLButtonElement | null>(null);

  const rawBook = activeStudy ? booksById[activeStudy.bookId] : null;

  useEffect(() => {
    if (language === 'zh-CN' && activeStudy?.bookId) {
      void ensureBookLocalization(activeStudy.bookId, language);
    }
  }, [language, activeStudy?.bookId, ensureBookLocalization]);

  const book = useMemo(() => {
    if (!rawBook) return null;
    if (language !== 'zh-CN') return rawBook;
    return localizeBook(rawBook, zhOverlaysByBook[rawBook.id]);
  }, [rawBook, language, zhOverlaysByBook]);

  // Scroll the active exercise smoothly into view when stepping exercises
  useEffect(() => {
    if (!activeStudy) return;
    const timer = window.setTimeout(() => {
      activeItemRef.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }, 40);
    return () => window.clearTimeout(timer);
  }, [activeStudy]);

  if (!activeStudy || !book) return null;

  const bookStats = computeBookProgress(book, progress);

  const isChapterCollapsed = (chapterId: string) => {
    const marker = collapsedAt[chapterId];
    if (!marker) return false;
    // Automatically show the active chapter if user stepped into it from another exercise
    if (chapterId === activeStudy.chapterId && marker !== activeStudy.exercise.id) {
      return false;
    }
    return true;
  };

  const toggleChapter = (chapterId: string) => {
    setCollapsedAt((prev) => ({
      ...prev,
      [chapterId]: isChapterCollapsed(chapterId) ? undefined : activeStudy.exercise.id,
    }));
  };

  return (
    <aside
      aria-label="Course outline"
      data-testid="book-outline-sidebar"
      className={cn(
        'flex h-full flex-col bg-[var(--bg-surface)]',
        fullWidth ? 'w-full flex-1' : 'w-64 shrink-0 border-r border-[var(--border-subtle)]',
      )}
    >
      {/* Course Header + Slim Mastery Progress */}
      <div className="shrink-0 space-y-2.5 border-b border-[var(--border-subtle)] px-3.5 py-3">
        <button
          type="button"
          onClick={() => {
            void selectBook(book.id);
            setRoute('books');
          }}
          data-testid="outline-back-to-books"
          className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[var(--text-muted)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
        >
          <ArrowLeft className="h-3 w-3" />
          <span>{t('books.allBooksShort')}</span>
        </button>

        <div>
          <h2 className="line-clamp-2 text-[12.5px] font-semibold leading-snug tracking-tight text-[var(--text-primary)]">
            {book.title}
          </h2>
          <div className="mt-2 space-y-1">
            <div className="flex items-center justify-between font-mono text-[10px] tabular-nums">
              <span className="text-[var(--text-secondary)]">
                {t('books.masteredProgress', {
                  mastered: bookStats.mastered,
                  total: bookStats.total,
                })}
              </span>
              <span className="text-[var(--accent)]">{bookStats.percent}%</span>
            </div>
            <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
              <div
                style={{ width: `${bookStats.percent}%` }}
                className="h-full bg-[var(--accent)] transition-[width] duration-200"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Collapsible Chapter Accordion */}
      <div className="flex-1 overflow-y-auto py-1.5">
        {book.chapters.map((chapter) => {
          const isCollapsed = isChapterCollapsed(chapter.id);
          const chStats = computeChapterProgress(book.id, chapter, progress);
          const containsActive = activeStudy.chapterId === chapter.id;

          return (
            <div
              key={chapter.id}
              data-testid={`outline-chapter-${chapter.id}`}
              className="border-b border-[var(--border-subtle)]/60 last:border-b-0"
            >
              <button
                type="button"
                onClick={() => toggleChapter(chapter.id)}
                aria-expanded={!isCollapsed}
                className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left transition-colors hover:bg-[var(--bg-elevated)]/45 cursor-pointer"
              >
                <div className="flex min-w-0 items-center gap-1.5">
                  {isCollapsed ? (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  ) : (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />
                  )}
                  <span
                    className={cn(
                      'truncate text-[11px] font-semibold',
                      containsActive ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]',
                    )}
                  >
                    {language === 'zh-CN'
                      ? chapter.title
                      : `Ch. ${chapter.number} · ${chapter.title.replace(/^Chapter\s+\d+\s*[—–-]\s*/i, '')}`}
                  </span>
                </div>
                <span className="shrink-0 font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                  {chStats.mastered}/{chStats.total}
                </span>
              </button>

              {!isCollapsed && (
                <div className="pb-1">
                  {chapter.exercises.map((ex) => {
                    const isActive = activeStudy.exercise.id === ex.id;
                    const prog = progress[makeProgressKey(book.id, ex.id)];
                    const status: PracticeStatus = prog?.mastery ?? 'not_started';

                    return (
                      <button
                        key={ex.id}
                        ref={isActive ? activeItemRef : null}
                        type="button"
                        onClick={() => {
                          void openExercise(book.id, ex.id);
                          onSelectExercise?.();
                        }}
                        data-testid={`outline-exercise-${ex.id}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={cn(
                          'relative flex w-full items-start gap-2.5 px-3 py-2 text-left transition-colors cursor-pointer',
                          isActive
                            ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                            : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)]/55 hover:text-[var(--text-primary)]',
                        )}
                      >
                        {isActive && (
                          <span className="absolute inset-y-1.5 left-0 w-[2.5px] rounded-r bg-[var(--accent)]" />
                        )}
                        <span className="mt-0.5">
                          <StatusMarker status={status} isActive={isActive} />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p
                            className={cn(
                              'line-clamp-2 text-[11.5px] leading-snug',
                              isActive ? 'font-semibold text-[var(--text-primary)]' : 'font-medium',
                            )}
                          >
                            <span className="mr-1 font-mono text-[10px] text-[var(--text-muted)]">
                              {String(ex.order).padStart(2, '0')}
                            </span>
                            {ex.title}
                          </p>
                          <div className="mt-1 flex items-center gap-1.5 font-mono text-[9.5px] text-[var(--text-muted)] tabular-nums">
                            <span
                              className={cn(
                                ex.type === 'etude' && 'text-[var(--accent)]',
                              )}
                            >
                              {t(`books.type.${ex.type}`)}
                            </span>
                            <span>·</span>
                            <span>{ex.targetBpm} BPM</span>
                            {ex.tuning !== 'E Standard' && (
                              <>
                                <span>·</span>
                                <span>{ex.tuning}</span>
                              </>
                            )}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
