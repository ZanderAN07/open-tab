import {
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Gauge,
  Square,
  Trophy,
} from 'lucide-react';
import { useEffect, useMemo, useRef } from 'react';
import { useTranslation } from '@/i18n/useTranslation';
import { makeProgressKey } from '@/services/bookService';
import { useBookStore } from '@/stores/bookStore';
import { usePlayerStore } from '@/stores/playerStore';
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

export function LessonGuidePanel() {
  const { t, masteryLabel, language } = useTranslation();
  const scrollBodyRef = useRef<HTMLDivElement>(null);

  const activeStudy = useBookStore((s) => s.activeStudy);
  const zhOverlaysByBook = useBookStore((s) => s.zhOverlaysByBook);
  const ensureBookLocalization = useBookStore((s) => s.ensureBookLocalization);
  const progress = useBookStore((s) => s.progress);
  const isLoadingExercise = useBookStore((s) => s.isLoadingExercise);
  const stepExercise = useBookStore((s) => s.stepExercise);
  const completeAndNext = useBookStore((s) => s.completeAndNext);
  const setExerciseMastery = useBookStore((s) => s.setExerciseMastery);
  const recordExerciseBpm = useBookStore((s) => s.recordExerciseBpm);
  const toggleChecklistItem = useBookStore((s) => s.toggleChecklistItem);
  const logBookPracticeMinutes = useBookStore((s) => s.logBookPracticeMinutes);

  const score = usePlayerStore((s) => s.score);
  const playbackSpeed = usePlayerStore((s) => s.playbackSpeed);
  const trainerEnabled = usePlayerStore((s) => s.trainer.enabled);
  const configureTrainer = usePlayerStore((s) => s.configureTrainer);
  const startTrainer = usePlayerStore((s) => s.startTrainer);
  const stopTrainer = usePlayerStore((s) => s.stopTrainer);
  const setLoopMeasures = usePlayerStore((s) => s.setLoopMeasures);

  const pushToast = useUiStore((s) => s.pushToast);

  useEffect(() => {
    if (language === 'zh-CN' && activeStudy?.bookId) {
      void ensureBookLocalization(activeStudy.bookId, language);
    }
  }, [language, activeStudy?.bookId, ensureBookLocalization]);

  // Scroll lesson reader back to top smoothly whenever the active exercise changes
  useEffect(() => {
    if (scrollBodyRef.current) {
      scrollBodyRef.current.scrollTop = 0;
    }
  }, [activeStudy?.exercise.id]);

  const exercise = useMemo(() => {
    if (!activeStudy) return null;
    const base = activeStudy.exercise;
    if (language !== 'zh-CN') return base;
    const exLoc = zhOverlaysByBook[activeStudy.bookId]?.exercises?.[base.id];
    if (!exLoc) return base;
    return {
      ...base,
      title: exLoc.title || base.title,
      focus: exLoc.focus || exLoc.summary || base.focus,
      summary: exLoc.summary || base.summary,
      theoryExplanation: exLoc.theoryExplanation || base.theoryExplanation,
      mechanics: exLoc.mechanics ?? base.mechanics,
      practiceSteps:
        exLoc.practiceSteps && exLoc.practiceSteps.length > 0
          ? exLoc.practiceSteps
          : base.practiceSteps,
      commonMistakes:
        exLoc.commonMistakes && exLoc.commonMistakes.length > 0
          ? exLoc.commonMistakes
          : base.commonMistakes,
      checklist: exLoc.checklist && exLoc.checklist.length > 0 ? exLoc.checklist : base.checklist,
      measureNotes:
        exLoc.measureNotes && exLoc.measureNotes.length > 0
          ? exLoc.measureNotes
          : base.measureNotes,
    };
  }, [activeStudy, language, zhOverlaysByBook]);

  if (!activeStudy || !exercise) return null;

  const exProg = progress[makeProgressKey(activeStudy.bookId, exercise.id)];
  const currentMastery: PracticeStatus = exProg?.mastery ?? 'not_started';
  const bestBpm = exProg?.bestBpm ?? 0;
  const checkedItems = exProg?.checkedItems ?? [];
  const liveBpm = speedToBpm(score?.tempo ?? exercise.targetBpm, playbackSpeed);

  const checklist = exercise.checklist ?? [];
  const allChecked =
    checklist.length > 0 && checklist.every((_, idx) => checkedItems.includes(idx));
  const bpmProgressPct = Math.min(
    100,
    Math.round((Math.min(bestBpm, exercise.targetBpm) / Math.max(1, exercise.targetBpm)) * 100),
  );

  const handleRampToTarget = () => {
    if (trainerEnabled) {
      stopTrainer();
      pushToast({
        title: language === 'zh-CN' ? '已停止渐进变速训练' : 'Stopped BPM speed ramp',
        variant: 'info',
      });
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
      title:
        language === 'zh-CN'
          ? `开始渐进变速 ${exercise.recommendedStartBpm} → ${exercise.targetBpm} BPM`
          : `Ramping ${exercise.recommendedStartBpm} → ${exercise.targetBpm} BPM`,
      description:
        language === 'zh-CN'
          ? '循环整首练习（每 2 遍自动递增 +5 BPM）。'
          : 'Looping full exercise (+5 BPM every 2 reps).',
      variant: 'success',
    });
  };

  const handleCompleteAndNext = async () => {
    const result = await completeAndNext(liveBpm);
    if (!result) return;
    pushToast({
      title: result.advanced
        ? language === 'zh-CN'
          ? '已完成本课'
          : 'Exercise completed'
        : language === 'zh-CN'
          ? '已完成整本教材！'
          : 'Workbook completed',
      description: result.advanced
        ? language === 'zh-CN'
          ? `已标记“${exercise.title}”为已掌握，并进入下一课。`
          : `Marked "${result.completedTitle}" Mastered and loaded next lesson.`
        : language === 'zh-CN'
          ? `已标记“${exercise.title}”为已掌握，恭喜通关！`
          : `Marked "${result.completedTitle}" Mastered — you finished the workbook!`,
      variant: 'success',
    });
  };

  return (
    <div
      data-testid="lesson-guide-panel"
      className="flex min-h-0 flex-1 flex-col bg-[var(--bg-surface)]"
    >
      {/* Independently Scrollable Editorial Lesson Body */}
      <div ref={scrollBodyRef} className="flex-1 overflow-y-auto px-5 py-5">
        <div className="mx-auto max-w-prose space-y-6 pb-4">
          {/* 1. LESSON HEADER */}
          <header className="space-y-2.5 border-b border-[var(--border-subtle)] pb-4">
            <div className="flex flex-wrap items-center gap-1.5 font-mono text-[10.5px] text-[var(--text-muted)]">
              <span className="font-semibold text-[var(--accent)]">
                {t('lesson.chapterPrefix', { num: activeStudy.chapterNumber })}
              </span>
              <span>·</span>
              <span>
                {t('lesson.positionOf', {
                  type: t(`books.type.${exercise.type}`),
                  index: activeStudy.flatIndex + 1,
                  total: activeStudy.totalExercises,
                })}
              </span>
              <span>·</span>
              <span>{exercise.tuning}</span>
            </div>

            <h2
              data-testid="lesson-guide-title"
              className="text-[16px] font-semibold leading-snug tracking-tight text-[var(--text-primary)]"
            >
              {exercise.title}
            </h2>

            {/* Best / Target BPM Progress Strip */}
            <div className="space-y-1 pt-0.5">
              <div className="flex items-center justify-between font-mono text-[10.5px] tabular-nums">
                <span className="text-[var(--text-muted)]" data-testid="lesson-best-bpm">
                  {t('lesson.bestBpm', {
                    bpm: bestBpm > 0 ? `${bestBpm} BPM` : t('lesson.notRecorded'),
                  })}
                </span>
                <span className="font-medium text-[var(--text-secondary)]">
                  {t('lesson.targetBpm', { bpm: exercise.targetBpm })}
                </span>
              </div>
              <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                <div
                  style={{ width: `${bpmProgressPct}%` }}
                  className="h-full bg-[var(--accent)] transition-[width] duration-200"
                />
              </div>
            </div>

            {/* Primary Practice Actions */}
            <div className="space-y-2 pt-2">
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handleRampToTarget}
                  data-testid="lesson-ramp-bpm-btn"
                  title={`${exercise.recommendedStartBpm} → ${exercise.targetBpm} BPM`}
                  className={cn(
                    'inline-flex h-8 items-center justify-center gap-1.5 rounded-md border px-2.5 text-[11.5px] font-medium transition-colors cursor-pointer',
                    trainerEnabled
                      ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                      : 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)] hover:bg-[var(--accent)] hover:text-white',
                  )}
                >
                  {trainerEnabled ? (
                    <Square className="h-3 w-3 fill-current" />
                  ) : (
                    <Gauge className="h-3.5 w-3.5" />
                  )}
                  <span className="tabular-nums">
                    {trainerEnabled
                      ? t('lesson.stopRamp')
                      : t('lesson.rampRange', {
                          start: exercise.recommendedStartBpm,
                          target: exercise.targetBpm,
                        })}
                  </span>
                </button>

                <select
                  aria-label="Lesson mastery status"
                  value={currentMastery}
                  onChange={(e) => {
                    const next = e.target.value as PracticeStatus;
                    setExerciseMastery(activeStudy.bookId, exercise.id, next);
                    if (next === 'mastered') {
                      recordExerciseBpm(
                        activeStudy.bookId,
                        exercise.id,
                        Math.max(liveBpm, exercise.targetBpm),
                      );
                    }
                    pushToast({
                      title: `${masteryLabel(next)}`,
                      variant: 'success',
                    });
                  }}
                  data-testid="lesson-mastery-select"
                  className="h-8 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[11.5px] font-medium text-[var(--text-primary)] cursor-pointer"
                >
                  {MASTERY_OPTIONS.map((st) => (
                    <option key={st} value={st}>
                      {masteryLabel(st)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-3 text-[11px] text-[var(--text-muted)]">
                <button
                  type="button"
                  onClick={() => {
                    recordExerciseBpm(activeStudy.bookId, exercise.id, liveBpm);
                    pushToast({
                      title: t('lesson.saveBpm', { bpm: liveBpm }),
                      variant: 'success',
                    });
                  }}
                  data-testid="lesson-save-bpm-btn"
                  className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] cursor-pointer tabular-nums"
                >
                  <Trophy className="h-3 w-3 text-[var(--accent)]" />
                  <span>{t('lesson.saveBpm', { bpm: liveBpm })}</span>
                </button>
                <span className="text-[var(--border-strong)]">·</span>
                <button
                  type="button"
                  onClick={() => {
                    logBookPracticeMinutes(activeStudy.bookId, exercise.id, 5, liveBpm);
                    pushToast({
                      title: t('lesson.log5m'),
                      variant: 'success',
                    });
                  }}
                  data-testid="lesson-log-session-btn"
                  className="inline-flex items-center gap-1 font-mono text-[10.5px] text-[var(--text-secondary)] transition-colors hover:text-[var(--accent)] cursor-pointer"
                >
                  <Clock className="h-3 w-3 text-[var(--accent)]" />
                  <span>{t('lesson.log5m')}</span>
                </button>
              </div>
            </div>
          </header>

          {/* 2. WHAT YOU'LL MASTER & CONCEPT */}
          <section data-testid="lesson-section-concept" className="space-y-2.5">
            <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t('lesson.section.concept')}
            </h3>
            <p className="text-[13px] font-medium leading-[1.7] text-[var(--text-primary)]">
              {exercise.summary || exercise.focus}
            </p>
            {exercise.theoryExplanation && (
              <p className="text-[13px] leading-[1.7] text-[var(--text-secondary)]">
                {exercise.theoryExplanation}
              </p>
            )}
          </section>

          {/* 3. FRETTING & PICKING MECHANICS */}
          {exercise.mechanics && (
            <section
              data-testid="lesson-section-mechanics"
              className="space-y-3 border-t border-[var(--border-subtle)] pt-6"
            >
              <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('lesson.section.mechanics')}
              </h3>
              <dl className="space-y-3 text-[13px] leading-[1.7]">
                <div>
                  <dt className="text-[11px] font-semibold text-[var(--text-primary)]">
                    {t('lesson.frettingHand')}
                  </dt>
                  <dd className="mt-0.5 text-[var(--text-secondary)]">
                    {exercise.mechanics.frettingHand}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] font-semibold text-[var(--text-primary)]">
                    {t('lesson.pickingHand')}
                  </dt>
                  <dd className="mt-0.5 text-[var(--text-secondary)]">
                    {exercise.mechanics.pickingHand}
                  </dd>
                </div>
              </dl>
            </section>
          )}

          {/* 4. HOW TO PRACTICE (+ BAR-BY-BAR NOTES) */}
          {exercise.practiceSteps && exercise.practiceSteps.length > 0 && (
            <section
              data-testid="lesson-section-practice"
              className="space-y-3 border-t border-[var(--border-subtle)] pt-6"
            >
              <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('lesson.section.practice')}
              </h3>
              <ol className="space-y-2.5 text-[13px] leading-[1.7] text-[var(--text-secondary)]">
                {exercise.practiceSteps.map((step, idx) => (
                  <li key={step} className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--bg-elevated)] font-mono text-[10px] font-semibold text-[var(--text-primary)] tabular-nums">
                      {idx + 1}
                    </span>
                    <span className="min-w-0 flex-1">{step}</span>
                  </li>
                ))}
              </ol>

              {exercise.measureNotes && exercise.measureNotes.length > 0 && (
                <div className="space-y-1.5 pt-2">
                  <h4 className="text-[10.5px] font-medium uppercase tracking-wider text-[var(--text-muted)]">
                    {t('lesson.barByBar')}
                  </h4>
                  <ul className="divide-y divide-[var(--border-subtle)]/70 border-y border-[var(--border-subtle)]/70 text-[12px] leading-[1.7]">
                    {exercise.measureNotes.map((mn) => (
                      <li key={mn.bars} className="flex items-baseline gap-2.5 py-1.5">
                        <button
                          className="lesson-bars"
                          disabled={isLoadingExercise || trainerEnabled || !score}
                          title={language === 'zh-CN' ? '循环此乐段' : 'Loop these bars'}
                          onClick={() => {
                            const [a, b = a] = mn.bars.match(/\d+/g)?.map(Number) ?? [];
                            if (!a || !b || !score || b > score.measures.length) return;
                            setLoopMeasures(a, b);
                            useUiStore.getState().setMobileBookPane('score');
                          }}
                        >
                          {mn.bars}
                        </button>
                        <span className="min-w-0 flex-1 text-[var(--text-secondary)]">
                          {mn.note}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </section>
          )}

          {/* 5. WATCH OUT FOR (COMMON MISTAKES -> FIX) */}
          {exercise.commonMistakes && exercise.commonMistakes.length > 0 && (
            <section
              data-testid="lesson-section-mistakes"
              className="space-y-3 border-t border-[var(--border-subtle)] pt-6"
            >
              <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('lesson.section.mistakes')}
              </h3>
              <ul className="space-y-3 text-[13px] leading-[1.7]">
                {exercise.commonMistakes.map((item) => (
                  <li key={item.mistake} className="space-y-1">
                    <p className="border-l-2 border-[var(--danger)]/50 pl-3 font-medium text-[var(--text-primary)]">
                      <span>{item.mistake}</span>
                    </p>
                    <p className="border-l-2 border-[var(--accent)]/50 pl-3 text-[var(--text-secondary)]">
                      <span className="font-medium text-[var(--accent)]">
                        {t('lesson.fixPrefix')}
                      </span>
                      {item.fix}
                    </p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          {/* 6. SELF-CHECK CHECKLIST (PERSISTED) */}
          {checklist.length > 0 && (
            <section
              data-testid="lesson-section-checklist"
              className="space-y-3 border-t border-[var(--border-subtle)] pt-6"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t('lesson.section.checklist')}
                </h3>
                <span className="font-mono text-[10.5px] text-[var(--text-muted)] tabular-nums">
                  {checkedItems.filter((i) => i < checklist.length).length} / {checklist.length}
                </span>
              </div>

              <div className="space-y-2">
                {checklist.map((criterion, idx) => {
                  const isChecked = checkedItems.includes(idx);
                  return (
                    <label
                      key={criterion}
                      data-testid={`lesson-checklist-item-${idx}`}
                      className="flex items-start gap-2.5 text-[13px] leading-[1.7] cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleChecklistItem(activeStudy.bookId, exercise.id, idx)}
                        className="sr-only"
                      />
                      <span
                        aria-hidden="true"
                        className={cn(
                          'mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors',
                          isChecked
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'border-[var(--border-strong)] bg-[var(--bg-app)] text-transparent',
                        )}
                      >
                        <Check className="h-3 w-3 stroke-[2.75]" />
                      </span>
                      <span
                        className={cn(
                          'min-w-0 flex-1 transition-colors',
                          isChecked
                            ? 'text-[var(--text-muted)] line-through'
                            : 'text-[var(--text-primary)]',
                        )}
                      >
                        {criterion}
                      </span>
                    </label>
                  );
                })}
              </div>

              {allChecked && currentMastery !== 'mastered' && (
                <div
                  data-testid="lesson-all-checked-prompt"
                  className="flex items-center justify-between gap-2 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] px-3 py-2 text-[11.5px]"
                >
                  <span className="font-medium text-[var(--text-primary)]">
                    {t('lesson.allChecked')}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setExerciseMastery(activeStudy.bookId, exercise.id, 'mastered');
                      recordExerciseBpm(
                        activeStudy.bookId,
                        exercise.id,
                        Math.max(liveBpm, exercise.targetBpm),
                      );
                      pushToast({
                        title: masteryLabel('mastered'),
                        variant: 'success',
                      });
                    }}
                    data-testid="lesson-prompt-mark-mastered"
                    className="inline-flex items-center gap-1 rounded bg-[var(--accent)] px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-[var(--accent-hover)] cursor-pointer"
                  >
                    <CheckCircle2 className="h-3 w-3" />
                    {t('lesson.markMastered')}
                  </button>
                </div>
              )}
            </section>
          )}
        </div>
      </div>

      {/* Sticky Linear Progression Footer */}
      <footer className="flex shrink-0 items-center justify-between gap-2 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-2.5">
        <button
          type="button"
          disabled={!activeStudy.prevExerciseId || isLoadingExercise}
          onClick={() => void stepExercise('prev')}
          data-testid="lesson-footer-prev"
          className="inline-flex h-8 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          <span>{t('lesson.prev')}</span>
        </button>

        <button
          type="button"
          disabled={isLoadingExercise}
          onClick={() => void handleCompleteAndNext()}
          data-testid="lesson-complete-next-btn"
          className="inline-flex h-8 flex-1 items-center justify-center gap-1.5 rounded-md bg-[var(--accent)] px-3 text-xs font-semibold text-white transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50 cursor-pointer"
        >
          {activeStudy.nextExerciseId ? (
            <>
              <span>{t('lesson.completeAndNext')}</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </>
          ) : (
            <>
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{t('lesson.completeWorkbook')}</span>
            </>
          )}
        </button>
      </footer>
    </div>
  );
}
