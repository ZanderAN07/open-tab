import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  LogOut,
  PanelRight,
} from 'lucide-react';
import { useBookStore } from '@/stores/bookStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cn';

/**
 * Slim 36px contextual breadcrumb strip displayed right above the notation toolbar
 * while studying a curated Book Exercise. Full written instruction lives cleanly in
 * the dedicated right Lesson Guide panel (never stealing vertical score height).
 */
export function BookStudyStrip() {
  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const activeStudy = useBookStore((s) => s.activeStudy);
  const isLoadingExercise = useBookStore((s) => s.isLoadingExercise);
  const stepExercise = useBookStore((s) => s.stepExercise);
  const exitBookMode = useBookStore((s) => s.exitBookMode);
  const selectBook = useBookStore((s) => s.selectBook);

  const mixerOpen = useUiStore((s) => s.mixerOpen);
  const inspectorTab = useUiStore((s) => s.inspectorTab);
  const setInspectorTab = useUiStore((s) => s.setInspectorTab);
  const setMixerOpen = useUiStore((s) => s.setMixerOpen);
  const setMobileBookPane = useUiStore((s) => s.setMobileBookPane);
  const setRoute = useUiStore((s) => s.setRoute);

  if (!activeStudy) return null;
  const expectedTabId = `book:${activeStudy.bookId}:${activeStudy.exercise.id}`;
  if (activeTabId !== expectedTabId) return null;

  const isLessonOpenDesktop = mixerOpen && inspectorTab === 'lesson';

  const handleToggleLessonGuide = () => {
    const isNarrow = typeof window !== 'undefined' && window.innerWidth < 1024;
    if (isNarrow) {
      setMobileBookPane('lesson');
      return;
    }
    if (isLessonOpenDesktop) {
      setMixerOpen(false);
    } else {
      setInspectorTab('lesson');
    }
  };

  return (
    <div
      data-testid="book-study-strip"
      className="flex h-9 shrink-0 items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/55 px-3 text-[11px]"
    >
      {/* Left: Book › Chapter › Exercise Counter */}
      <div className="flex min-w-0 items-center gap-1.5">
        <button
          type="button"
          onClick={() => {
            void selectBook(activeStudy.bookId);
            setRoute('books');
          }}
          data-testid="book-strip-breadcrumb"
          title="Return to Book Overview"
          className="inline-flex min-w-0 items-center gap-1.5 text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] cursor-pointer"
        >
          <BookOpen className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
          <span className="hidden max-w-[200px] truncate font-medium text-[var(--text-primary)] md:inline xl:max-w-[280px]">
            {activeStudy.bookTitle}
          </span>
          <span className="hidden text-[var(--text-muted)] md:inline">›</span>
          <span className="shrink-0 font-mono text-[10.5px]">
            Ch. {activeStudy.chapterNumber}
          </span>
          <span className="text-[var(--text-muted)]">›</span>
          <span
            className="shrink-0 font-mono text-[10.5px] font-medium text-[var(--text-primary)] tabular-nums"
            data-testid="book-strip-counter"
          >
            {activeStudy.flatIndex + 1} / {activeStudy.totalExercises}
          </span>
        </button>
      </div>

      {/* Right: Prev / Next, Lesson Guide focus toggle, Exit Study */}
      <div className="flex shrink-0 items-center gap-1.5">
        <div className="flex items-center gap-0.5">
          <button
            type="button"
            disabled={!activeStudy.prevExerciseId || isLoadingExercise}
            onClick={() => void stepExercise('prev')}
            data-testid="book-prev-exercise"
            aria-label="Previous book exercise"
            title="Previous Exercise"
            className="flex h-6 w-6 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
          >
            <ChevronLeft className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            disabled={!activeStudy.nextExerciseId || isLoadingExercise}
            onClick={() => void stepExercise('next')}
            data-testid="book-next-exercise"
            aria-label="Next book exercise"
            title="Next Exercise"
            className="flex h-6 w-6 items-center justify-center rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
          >
            <ChevronRight className="h-3.5 w-3.5" />
          </button>
        </div>

        <button
          type="button"
          onClick={handleToggleLessonGuide}
          aria-pressed={isLessonOpenDesktop}
          data-testid="book-lesson-guide-toggle"
          className={cn(
            'hidden h-6 items-center gap-1.5 rounded border px-2 text-[10.5px] font-medium transition-colors lg:inline-flex cursor-pointer',
            isLessonOpenDesktop
              ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
          )}
        >
          <PanelRight className="h-3 w-3" />
          <span>Lesson Guide</span>
        </button>

        <button
          type="button"
          onClick={() => void exitBookMode()}
          data-testid="book-exit-study-btn"
          title="Exit Book Study Mode and return to regular Player"
          className="inline-flex h-6 items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-[10.5px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
        >
          <LogOut className="h-3 w-3" />
          <span className="hidden sm:inline">Exit Study</span>
        </button>
      </div>
    </div>
  );
}
