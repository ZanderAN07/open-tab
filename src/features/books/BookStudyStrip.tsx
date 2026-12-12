import {
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  Clock,
  Gauge,
  Trophy,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { makeProgressKey } from '@/services/bookService';
import { useBookStore } from '@/stores/bookStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { PRACTICE_STATUS_LABELS } from '@/stores/practiceStore';
import { useUiStore } from '@/stores/uiStore';
import type { PracticeStatus } from '@/types/library';
import { cn } from '@/utils/cn';
import { speedToBpm } from '@/utils/musicMath';

const MASTERY_OPTIONS: ReadonlyArray<PracticeStatus> = [
  'not_started',
  'learning',
  'practicing',
  'comfortable',
  'mastered',
];

export function BookStudyStrip() {
  const [notesOpen, setNotesOpen] = useState(false);

  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const activeStudy = useBookStore((s) => s.activeStudy);
  const progress = useBookStore((s) => s.progress);
  const isLoadingExercise = useBookStore((s) => s.isLoadingExercise);
  const stepExercise = useBookStore((s) => s.stepExercise);
  const clearActiveStudy = useBookStore((s) => s.clearActiveStudy);
  const setExerciseMastery = useBookStore((s) => s.setExerciseMastery);
  const recordExerciseBpm = useBookStore((s) => s.recordExerciseBpm);
  const logBookPracticeMinutes = useBookStore((s) => s.logBookPracticeMinutes);
  const selectBook = useBookStore((s) => s.selectBook);

  const score = usePlayerStore((s) => s.score);
  const playbackSpeed = usePlayerStore((s) => s.playbackSpeed);
  const trainerEnabled = usePlayerStore((s) => s.trainer.enabled);
  const configureTrainer = usePlayerStore((s) => s.configureTrainer);
  const startTrainer = usePlayerStore((s) => s.startTrainer);
  const stopTrainer = usePlayerStore((s) => s.stopTrainer);
  const setLoopMeasures = usePlayerStore((s) => s.setLoopMeasures);

  const setRoute = useUiStore((s) => s.setRoute);
  const pushToast = useUiStore((s) => s.pushToast);

  if (!activeStudy) return null;
  const expectedTabId = `book:${activeStudy.bookId}:${activeStudy.exercise.id}`;
  if (activeTabId !== expectedTabId) return null;

  const { exercise } = activeStudy;
  const exProg = progress[makeProgressKey(activeStudy.bookId, exercise.id)];
  const currentMastery: PracticeStatus = exProg?.mastery ?? 'not_started';
  const bestBpm = exProg?.bestBpm ?? 0;
  const liveBpm = speedToBpm(score?.tempo ?? exercise.targetBpm, playbackSpeed);

  const handleRampToTarget = () => {
    if (trainerEnabled) {
      stopTrainer();
      pushToast({ title: 'Stopped BPM speed ramp', variant: 'info' });
      return;
    }
    const barCount = Math.max(1, score?.measures.length ?? exercise.measureCount);
    setLoopMeasures(1, barCount);
    configureTrainer({
      startBpm: exercise.recommendedStartBpm,
      targetBpm: exercise.targetBpm,
      stepBpm: 5,
      repsPerLevel: 2,
      restSeconds: 0,
    });
    startTrainer();
    pushToast({
      title: `Ramping ${exercise.recommendedStartBpm} → ${exercise.targetBpm} BPM`,
      description: 'Looping full exercise (+5 BPM every 2 reps).',
      variant: 'success',
    });
  };

  return (
    <div
      data-testid="book-study-strip"
      className="shrink-0 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)]/65 text-[11px]"
    >
      {/* Slim Single-Row Study Context Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5">
        <div className="flex min-w-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              void selectBook(activeStudy.bookId);
              setRoute('books');
            }}
            data-testid="book-strip-breadcrumb"
            title="Return to Book Outline"
            className="inline-flex min-w-0 items-center gap-1.5 text-[var(--text-secondary)] hover:text-[var(--accent)] cursor-pointer"
          >
            <BookOpen className="h-3.5 w-3.5 shrink-0 text-[var(--accent)]" />
            <span className="hidden max-w-[180px] truncate font-medium text-[var(--text-primary)] lg:inline xl:max-w-[260px]">
              {activeStudy.bookTitle}
            </span>
            <span className="hidden text-[var(--text-muted)] lg:inline">›</span>
            <span className="shrink-0 font-mono text-[10.5px]">Ch. {activeStudy.chapterNumber}</span>
            <span className="text-[var(--text-muted)]">›</span>
            <span
              className="shrink-0 font-mono text-[10.5px] text-[var(--text-primary)] tabular-nums"
              data-testid="book-strip-counter"
            >
              {activeStudy.flatIndex + 1} / {activeStudy.totalExercises}
            </span>
          </button>

          <div className="ml-1 flex items-center gap-0.5">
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
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => setNotesOpen((v) => !v)}
            aria-expanded={notesOpen}
            data-testid="book-notes-toggle"
            className={cn(
              'inline-flex h-6 items-center gap-1 rounded border px-2 text-[10.5px] font-medium transition-colors cursor-pointer',
              notesOpen
                ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
            )}
          >
            <span>Lesson Notes</span>
            {notesOpen ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
          </button>

          <button
            type="button"
            onClick={handleRampToTarget}
            data-testid="book-ramp-bpm-btn"
            title={`Start Progressive BPM Trainer from ${exercise.recommendedStartBpm} to ${exercise.targetBpm} BPM`}
            className={cn(
              'inline-flex h-6 items-center gap-1 rounded border px-2 font-mono text-[10px] font-medium transition-colors cursor-pointer',
              trainerEnabled
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
            )}
          >
            <Gauge className="h-3 w-3" />
            <span className="hidden sm:inline">
              {trainerEnabled ? 'Stop Ramp' : `Ramp → ${exercise.targetBpm}`}
            </span>
          </button>

          <select
            aria-label="Exercise mastery status"
            value={currentMastery}
            onChange={(e) => {
              const next = e.target.value as PracticeStatus;
              setExerciseMastery(activeStudy.bookId, exercise.id, next);
              if (next === 'mastered') {
                recordExerciseBpm(activeStudy.bookId, exercise.id, Math.max(liveBpm, exercise.targetBpm));
              }
              pushToast({
                title: `Marked "${exercise.title}" as ${PRACTICE_STATUS_LABELS[next]}`,
                variant: 'success',
              });
            }}
            data-testid="book-mastery-select"
            className="h-6 min-w-[106px] rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[10.5px] text-[var(--text-primary)] cursor-pointer"
          >
            {MASTERY_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {PRACTICE_STATUS_LABELS[st]}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={clearActiveStudy}
            aria-label="Exit book study bar"
            title="Dismiss study strip"
            className="flex h-6 w-6 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Collapsible Lesson Focus & Technique Tips Drawer */}
      {notesOpen && (
        <div
          data-testid="book-notes-drawer"
          className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-xs"
        >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-semibold text-[var(--text-primary)]">{exercise.title}</span>
                <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                  {exercise.tuning} · Target {exercise.targetBpm} BPM
                </span>
                {exercise.techniques.map((t) => (
                  <span
                    key={t}
                    className="rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)]"
                  >
                    {t}
                  </span>
                ))}
              </div>
              <p className="text-[11.5px] leading-relaxed text-[var(--text-secondary)]">
                <strong className="font-medium text-[var(--text-primary)]">Focus: </strong>
                {exercise.focus}
              </p>
              {exercise.tips.length > 0 && (
                <ul className="list-disc space-y-0.5 pl-4 text-[11px] text-[var(--text-muted)]">
                  {exercise.tips.map((tip) => (
                    <li key={tip}>{tip}</li>
                  ))}
                </ul>
              )}
            </div>

            <div className="flex shrink-0 flex-row items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-2 font-mono text-[10.5px] sm:flex-col sm:items-end sm:border-t-0 sm:pt-0">
              <span className="text-[var(--text-secondary)] tabular-nums" data-testid="book-best-bpm">
                Best: {bestBpm > 0 ? `${bestBpm} BPM` : '—'} / {exercise.targetBpm} BPM
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    recordExerciseBpm(activeStudy.bookId, exercise.id, liveBpm);
                    pushToast({ title: `Saved personal best: ${liveBpm} BPM`, variant: 'success' });
                  }}
                  data-testid="book-save-bpm-btn"
                  className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-1 text-[10.5px] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <Trophy className="h-3 w-3 text-[var(--accent)]" />
                  Save {liveBpm} BPM
                </button>
                <button
                  type="button"
                  onClick={() => {
                    logBookPracticeMinutes(activeStudy.bookId, exercise.id, 5, liveBpm);
                    pushToast({
                      title: 'Logged 5 min book study session',
                      description: 'Added to your Practice Dashboard analytics.',
                      variant: 'success',
                    });
                  }}
                  data-testid="book-log-session-btn"
                  className="inline-flex items-center gap-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 py-1 text-[10.5px] text-[var(--text-primary)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <Clock className="h-3 w-3 text-[var(--accent)]" />
                  Log 5m
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
