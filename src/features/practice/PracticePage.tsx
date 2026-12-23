import { LiveHistory } from '@/features/live/LivePlay';
import {
  ArrowDown,
  ArrowUp,
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flame,
  Pause,
  Play,
  Plus,
  SkipForward,
  Target,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { useTranslation } from '@/i18n/useTranslation';
import { useLibraryStore } from '@/stores/libraryStore';
import { PRACTICE_STATUS_LABELS, usePracticeStore } from '@/stores/practiceStore';
import { useUiStore } from '@/stores/uiStore';
import type { PracticeRoutine, RoutineStep } from '@/types/practice';
import { cn } from '@/utils/cn';
import { formatTimeMs } from '@/utils/musicMath';
import { computePracticeAnalytics } from '@/utils/practiceAnalytics';

const LEVEL_CLASSES = [
  'bg-[var(--bg-elevated)]',
  'bg-[var(--accent)]/25',
  'bg-[var(--accent)]/50',
  'bg-[var(--accent)]/75',
  'bg-[var(--accent)]',
] as const;

export function PracticePage() {
  const { t, isZh } = useTranslation();
  const [subTab, setSubTab] = useState<'dashboard' | 'planner'>('dashboard');

  const tabs = useLibraryStore((s) => s.tabs);
  const sessions = usePracticeStore((s) => s.sessions);
  const goals = usePracticeStore((s) => s.goals);
  const routines = usePracticeStore((s) => s.routines);
  const addGoal = usePracticeStore((s) => s.addGoal);
  const deleteGoal = usePracticeStore((s) => s.deleteGoal);
  const createRoutine = usePracticeStore((s) => s.createRoutine);
  const updateRoutine = usePracticeStore((s) => s.updateRoutine);
  const deleteRoutine = usePracticeStore((s) => s.deleteRoutine);
  const markRoutineCompleted = usePracticeStore((s) => s.markRoutineCompleted);
  const startSession = usePracticeStore((s) => s.startSession);
  const completeSession = usePracticeStore((s) => s.completeSession);

  const setRoute = useUiStore((s) => s.setRoute);
  const setInspectorTab = useUiStore((s) => s.setInspectorTab);
  const pushToast = useUiStore((s) => s.pushToast);

  const [goalTitle, setGoalTitle] = useState('');
  const [goalDailyMins, setGoalDailyMins] = useState('20');

  const [selectedRoutineId, setSelectedRoutineId] = useState<string>(routines[0]?.id ?? '');
  const [newRoutineName, setNewRoutineName] = useState('');
  const [newStepTitle, setNewStepTitle] = useState('');
  const [newStepCategory, setNewStepCategory] = useState<RoutineStep['category']>('technique');
  const [newStepMins, setNewStepMins] = useState('5');

  const [runnerState, setRunnerState] = useState<{
    routineId: string;
    stepIndex: number;
    remainingSeconds: number;
    isPaused: boolean;
  } | null>(null);

  const analytics = useMemo(() => computePracticeAnalytics(sessions), [sessions]);

  const activeRoutine: PracticeRoutine | undefined =
    routines.find((r) => r.id === selectedRoutineId) ?? routines[0];

  useEffect(() => {
    if (!runnerState || runnerState.isPaused) return;
    const id = window.setInterval(() => {
      setRunnerState((prev) => {
        if (!prev || prev.isPaused) return prev;
        if (prev.remainingSeconds <= 1) {
          const routine = usePracticeStore
            .getState()
            .routines.find((r) => r.id === prev.routineId);
          const nextIdx = prev.stepIndex + 1;
          const nextStep = routine?.steps[nextIdx];
          if (nextStep) {
            return {
              ...prev,
              stepIndex: nextIdx,
              remainingSeconds: nextStep.durationMinutes * 60,
            };
          }
          if (routine) {
            usePracticeStore.getState().markRoutineCompleted(routine.id);
            usePracticeStore.getState().completeSession(`Completed routine: ${routine.name}`);
            useUiStore.getState().pushToast({
              title: `Routine "${routine.name}" completed`,
              variant: 'success',
            });
          }
          return null;
        }
        return { ...prev, remainingSeconds: prev.remainingSeconds - 1 };
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [runnerState]);

  const handleStartRoutine = (routine: PracticeRoutine) => {
    const first = routine.steps[0];
    if (!first) return;
    startSession({
      tabId: null,
      tabTitle: routine.name,
      artist: 'Practice Routine',
      bpm: first.targetBpm ?? 100,
    });
    setRunnerState({
      routineId: routine.id,
      stepIndex: 0,
      remainingSeconds: first.durationMinutes * 60,
      isPaused: false,
    });
    pushToast({ title: `Started "${routine.name}"`, variant: 'info' });
  };

  const handleMoveStep = (routine: PracticeRoutine, idx: number, dir: -1 | 1) => {
    const targetIdx = idx + dir;
    if (targetIdx < 0 || targetIdx >= routine.steps.length) return;
    const nextSteps = [...routine.steps];
    const [moved] = nextSteps.splice(idx, 1);
    if (!moved) return;
    nextSteps.splice(targetIdx, 0, moved);
    updateRoutine(routine.id, { steps: nextSteps });
  };

  const masteryCounts = useMemo(() => {
    const counts: Record<string, number> = {
      not_started: 0,
      learning: 0,
      practicing: 0,
      comfortable: 0,
      mastered: 0,
    };
    for (const t of tabs) {
      counts[t.practiceStatus] = (counts[t.practiceStatus] ?? 0) + 1;
    }
    return counts;
  }, [tabs]);

  return (
    <div
      data-testid="practice-page"
      className="flex-1 overflow-y-auto bg-[var(--bg-app)] px-6 py-7 sm:px-10"
    >
      <div className="mx-auto max-w-5xl space-y-7 pb-12">
        {/* Header & Quiet Segmented Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="editorial page-title">
              {t('practice.title')}
            </h1>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {t('practice.subtitle')}
            </p>
          </div>

          <div className="flex items-center rounded-md bg-[var(--bg-surface)] p-0.5 border border-[var(--border-subtle)]">
            <button
              type="button"
              onClick={() => setSubTab('dashboard')}
              data-testid="practice-tab-dashboard"
              className={cn(
                'inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium cursor-pointer',
                subTab === 'dashboard'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              <BarChart3 className="h-3.5 w-3.5" />
              {t('practice.tabDashboard')}
            </button>
            <button
              type="button"
              onClick={() => setSubTab('planner')}
              data-testid="practice-tab-planner"
              className={cn(
                'inline-flex items-center gap-1.5 rounded px-3 py-1 text-xs font-medium cursor-pointer',
                subTab === 'planner'
                  ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]',
              )}
            >
              <CalendarClock className="h-3.5 w-3.5" />
              {t('practice.tabPlanner')}
            </button>
          </div>
        </div>

        {/* DASHBOARD VIEW */}
        {subTab === 'dashboard' && (
          <>
            {/* Clean 4-Column Flat KPI Strip */}
          <LiveHistory />
            <div className="grid grid-cols-2 divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)] py-4 sm:grid-cols-4 sm:divide-x sm:divide-y-0">
              {[
                { label: t('practice.today'), value: `${analytics.todayMinutes} min`, icon: Clock },
                { label: t('practice.thisWeek'), value: `${analytics.weekMinutes} min`, icon: Clock },
                { label: t('practice.totalTime'), value: `${analytics.totalMinutes} min`, icon: BarChart3 },
                { label: t('practice.streak'), value: `${analytics.currentStreakDays} d`, icon: Flame },
              ].map(({ label, value, icon: Icon }, i) => (
                <div key={label} className={cn('py-2 sm:py-0', i > 0 && 'sm:pl-5')}>
                  <div className="flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]">
                    <Icon className="h-3 w-3 text-[var(--accent)]" />
                    <span>{label}</span>
                  </div>
                  <p className="mt-1 font-mono text-2xl font-semibold text-[var(--text-primary)] tabular-nums">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            {/* Compact Authentic 12-Week Calendar Heatmap + Integrated Empty State */}
            <section className="flex flex-col justify-between gap-6 border-b border-[var(--border-subtle)] pb-7 lg:flex-row lg:items-center">
              <div>
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    {isZh ? '练习热力图（12 周）' : 'Activity Heatmap (12 Weeks)'}
                  </h2>
                  <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
                    <span>{isZh ? '少' : 'Less'}</span>
                    {LEVEL_CLASSES.map((cls, i) => (
                      <span key={i} className={cn('h-2.5 w-2.5 rounded-[2px]', cls)} />
                    ))}
                    <span>{isZh ? '多' : 'More'}</span>
                  </div>
                </div>

                <div className="mt-3 flex items-start gap-2 overflow-x-auto">
                  <div className="grid grid-rows-7 gap-1 pt-0.5 font-mono text-[9px] text-[var(--text-muted)]">
                    <span className="h-3.5 leading-[14px]">M</span>
                    <span className="h-3.5" />
                    <span className="h-3.5 leading-[14px]">W</span>
                    <span className="h-3.5" />
                    <span className="h-3.5 leading-[14px]">F</span>
                    <span className="h-3.5" />
                    <span className="h-3.5" />
                  </div>
                  <div className="inline-grid grid-flow-col grid-rows-7 gap-1">
                    {analytics.heatmap.map((day) => (
                      <div
                        key={day.dateKey}
                        title={`${day.dateKey}: ${day.minutes} min practiced`}
                        className={cn(
                          'h-3.5 w-3.5 rounded-[2.5px] border border-[var(--border-subtle)]/50',
                          LEVEL_CLASSES[day.level],
                        )}
                      />
                    ))}
                  </div>
                </div>
              </div>

              {sessions.length === 0 && (
                <div className="max-w-sm border-t border-[var(--border-subtle)] pt-4 lg:border-l lg:border-t-0 lg:pl-6 lg:pt-0">
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {isZh ? '暂无练习记录' : 'No recorded sessions yet'}
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-[var(--text-muted)]">
                    {isZh
                      ? '在播放器中开始计时练习或执行练习计划，即可查看练习热力图和速度曲线。'
                      : 'OpenTab only displays real recorded sessions. Start a timed session from the Player or run a routine to populate your heatmap and BPM curves.'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button
                      variant="accent"
                      size="sm"
                      onClick={() => {
                        setRoute('player');
                        setInspectorTab('practice');
                      }}
                    >
                      <Play className="h-3 w-3 fill-current" />{' '}
                      {isZh ? '开始练习' : 'Start Session'}
                    </Button>
                    <Button variant="default" size="sm" onClick={() => setSubTab('planner')}>
                      {isZh ? '练习计划' : 'Routine Planner'}
                    </Button>
                  </div>
                </div>
              )}
            </section>

            {/* Real Session History & BPM Progression (when sessions exist) */}
            {sessions.length > 0 && (
              <div className="grid gap-8 border-b border-[var(--border-subtle)] pb-7 lg:grid-cols-2">
                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Song Tempo Progress
                  </h2>
                  <div className="mt-2.5 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                    {analytics.songBpmProgress.map((item) => (
                      <div
                        key={item.tabTitle}
                        className="flex items-center justify-between py-2.5 text-xs"
                      >
                        <div>
                          <p className="font-medium text-[var(--text-primary)]">{item.tabTitle}</p>
                          <p className="text-[11px] text-[var(--text-muted)]">
                            {item.sessionsCount} sessions · {item.totalMinutes} min
                          </p>
                        </div>
                        <span className="font-mono text-xs font-semibold text-[var(--accent)]">
                          {item.firstBpm} → {item.bestBpm} BPM
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Recent Sessions
                  </h2>
                  <div className="mt-2.5 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                    {sessions.slice(0, 8).map((s) => (
                      <div key={s.id} className="flex items-center justify-between py-2.5 text-xs">
                        <div className="min-w-0">
                          <p className="truncate font-medium text-[var(--text-primary)]">
                            {s.tabTitle}
                          </p>
                          <p className="text-[10.5px] text-[var(--text-muted)]">
                            {new Date(s.startedAt).toLocaleDateString()} · Peak {s.maxBpm} BPM
                          </p>
                        </div>
                        <span className="font-mono text-xs text-[var(--text-secondary)]">
                          {formatTimeMs(s.durationSeconds * 1000)}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Personal Goals & Mastery Breakdown */}
            <div className="grid gap-8 md:grid-cols-2">
              <div>
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  <Target className="h-3.5 w-3.5 text-[var(--accent)]" />
                  <span>Personal Goals</span>
                </div>

                <form
                  className="mt-3 flex gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!goalTitle.trim()) return;
                    addGoal({
                      title: goalTitle.trim(),
                      dailyMinutesTarget: Math.max(5, Number(goalDailyMins) || 20),
                    });
                    setGoalTitle('');
                    pushToast({ title: 'Practice goal added', variant: 'success' });
                  }}
                >
                  <input
                    type="text"
                    value={goalTitle}
                    onChange={(e) => setGoalTitle(e.target.value)}
                    placeholder="Goal (e.g. Clean Drop-D riff at 124 BPM)"
                    className="h-8 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
                  />
                  <input
                    type="number"
                    min={5}
                    max={180}
                    value={goalDailyMins}
                    onChange={(e) => setGoalDailyMins(e.target.value)}
                    aria-label="Daily minutes target"
                    className="h-8 w-14 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-center font-mono text-xs text-[var(--text-primary)]"
                  />
                  <Button type="submit" size="md">
                    <Plus className="h-3.5 w-3.5" />
                  </Button>
                </form>

                {goals.length === 0 ? (
                  <p className="mt-3 text-xs text-[var(--text-muted)]">
                    Add a daily duration target to measure consistency.
                  </p>
                ) : (
                  <ul className="mt-3 divide-y divide-[var(--border-subtle)] border-t border-[var(--border-subtle)]">
                    {goals.map((g) => {
                      const pct = Math.min(
                        100,
                        Math.round((analytics.todayMinutes / g.dailyMinutesTarget) * 100),
                      );
                      return (
                        <li key={g.id} className="py-2.5 text-xs">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[var(--text-primary)]">{g.title}</span>
                            <div className="flex items-center gap-2 font-mono text-[10.5px] text-[var(--text-muted)]">
                              <span>
                                {analytics.todayMinutes}/{g.dailyMinutesTarget}m
                              </span>
                              <button
                                type="button"
                                onClick={() => deleteGoal(g.id)}
                                className="hover:text-[var(--danger)] cursor-pointer"
                              >
                                <Trash2 className="h-3 w-3" />
                              </button>
                            </div>
                          </div>
                          <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                            <div style={{ width: `${pct}%` }} className="h-full bg-[var(--accent)]" />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              <div>
                <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Repertoire Mastery
                </h2>
                <div className="mt-3 space-y-2.5">
                  {Object.entries(PRACTICE_STATUS_LABELS).map(([key, label]) => {
                    const count = masteryCounts[key] ?? 0;
                    const pct = tabs.length > 0 ? Math.round((count / tabs.length) * 100) : 0;
                    return (
                      <div key={key} className="space-y-1 text-xs">
                        <div className="flex justify-between">
                          <span className="text-[var(--text-secondary)]">{label}</span>
                          <span className="font-mono text-[11px] text-[var(--text-muted)] tabular-nums">
                            {count} ({pct}%)
                          </span>
                        </div>
                        <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--bg-elevated)]">
                          <div style={{ width: `${pct}%` }} className="h-full bg-[var(--accent)]" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </>
        )}

        {/* PLANNER VIEW */}
        {subTab === 'planner' && (
          <div className="grid gap-7 lg:grid-cols-3">
            <div className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Saved Routines
              </h2>

              <form
                className="flex gap-1.5"
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!newRoutineName.trim()) return;
                  const id = createRoutine(newRoutineName, 'Custom practice plan', [
                    { id: `step-${Date.now()}`, title: 'Warm-Up', category: 'warmup', durationMinutes: 5 },
                  ]);
                  setSelectedRoutineId(id);
                  setNewRoutineName('');
                  pushToast({ title: 'Created routine', variant: 'success' });
                }}
              >
                <input
                  type="text"
                  value={newRoutineName}
                  onChange={(e) => setNewRoutineName(e.target.value)}
                  placeholder="New routine name…"
                  className="h-8 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
                />
                <Button type="submit" size="md">
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </form>

              <div className="divide-y divide-[var(--border-subtle)] border-y border-[var(--border-subtle)]">
                {routines.map((r) => {
                  const totalMin = r.steps.reduce((acc, s) => acc + s.durationMinutes, 0);
                  const selected = activeRoutine?.id === r.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setSelectedRoutineId(r.id)}
                      className={cn(
                        'relative flex items-center justify-between px-3 py-2.5 text-xs transition-colors cursor-pointer',
                        selected ? 'bg-[var(--bg-surface)]' : 'hover:bg-[var(--bg-surface)]/60',
                      )}
                    >
                      {selected && (
                        <span className="absolute inset-y-2 left-0 w-[2px] rounded-r bg-[var(--accent)]" />
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-medium text-[var(--text-primary)]">{r.name}</p>
                        <p className="font-mono text-[10.5px] text-[var(--text-muted)]">
                          {r.steps.length} blocks · {totalMin} min
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          deleteRoutine(r.id);
                        }}
                        aria-label={`Delete ${r.name}`}
                        className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="space-y-4 border-t border-[var(--border-subtle)] pt-5 lg:col-span-2 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0">
              {activeRoutine ? (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
                    <div>
                      <h2 className="text-base font-semibold text-[var(--text-primary)]">
                        {activeRoutine.name}
                      </h2>
                      <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                        {activeRoutine.description || 'Structured step-by-step practice sequence'}
                      </p>
                    </div>
                    <Button
                      variant="accent"
                      onClick={() => handleStartRoutine(activeRoutine)}
                      disabled={activeRoutine.steps.length === 0}
                      data-testid="start-routine-button"
                    >
                      <Play className="h-3.5 w-3.5 fill-current" />
                      Run Routine
                    </Button>
                  </div>

                  {runnerState && runnerState.routineId === activeRoutine.id && (
                    <div
                      data-testid="active-routine-runner"
                      className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[var(--accent-border)] bg-[var(--accent-soft)] p-3.5"
                    >
                      <div>
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[var(--accent)]">
                          Step {runnerState.stepIndex + 1} of {activeRoutine.steps.length}
                        </span>
                        <p className="text-sm font-semibold text-[var(--text-primary)]">
                          {activeRoutine.steps[runnerState.stepIndex]?.title}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xl font-bold text-[var(--accent)] tabular-nums">
                          {formatTimeMs(runnerState.remainingSeconds * 1000)}
                        </span>
                        <Button
                          size="sm"
                          onClick={() =>
                            setRunnerState((prev) =>
                              prev ? { ...prev, isPaused: !prev.isPaused } : null,
                            )
                          }
                        >
                          {runnerState.isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                        </Button>
                        <Button
                          size="sm"
                          onClick={() => {
                            const nextIdx = runnerState.stepIndex + 1;
                            const nextStep = activeRoutine.steps[nextIdx];
                            if (nextStep) {
                              setRunnerState({
                                ...runnerState,
                                stepIndex: nextIdx,
                                remainingSeconds: nextStep.durationMinutes * 60,
                              });
                            } else {
                              markRoutineCompleted(activeRoutine.id);
                              completeSession(`Completed routine: ${activeRoutine.name}`);
                              setRunnerState(null);
                              pushToast({ title: 'Routine completed & logged', variant: 'success' });
                            }
                          }}
                        >
                          <SkipForward className="h-3.5 w-3.5" />
                        </Button>
                        <Button
                          variant="accent"
                          size="sm"
                          onClick={() => {
                            markRoutineCompleted(activeRoutine.id);
                            completeSession(`Completed routine: ${activeRoutine.name}`);
                            setRunnerState(null);
                            pushToast({ title: 'Routine saved to dashboard', variant: 'success' });
                          }}
                        >
                          <CheckCircle2 className="h-3.5 w-3.5" /> Finish
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="divide-y divide-[var(--border-subtle)] border-b border-[var(--border-subtle)]">
                    {activeRoutine.steps.map((step, idx) => (
                      <div
                        key={step.id}
                        className="flex items-center justify-between gap-3 py-2.5 text-xs"
                      >
                        <div className="flex items-center gap-3.5">
                          <span className="w-8 font-mono text-[11px] font-semibold text-[var(--accent)] tabular-nums">
                            {step.durationMinutes}m
                          </span>
                          <div>
                            <p className="font-medium text-[var(--text-primary)]">{step.title}</p>
                            <p className="text-[10.5px] capitalize text-[var(--text-muted)]">
                              {step.category}
                              {step.targetBpm ? ` · ${step.targetBpm} BPM` : ''}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveStep(activeRoutine, idx, -1)}
                            aria-label="Move step up"
                            className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === activeRoutine.steps.length - 1}
                            onClick={() => handleMoveStep(activeRoutine, idx, 1)}
                            aria-label="Move step down"
                            className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] disabled:opacity-30 cursor-pointer"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              updateRoutine(activeRoutine.id, {
                                steps: activeRoutine.steps.filter((s) => s.id !== step.id),
                              })
                            }
                            aria-label={`Remove ${step.title}`}
                            className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <form
                    className="flex flex-wrap items-center gap-2"
                    onSubmit={(e) => {
                      e.preventDefault();
                      if (!newStepTitle.trim()) return;
                      const step: RoutineStep = {
                        id: `step-${Date.now()}`,
                        title: newStepTitle.trim(),
                        category: newStepCategory,
                        durationMinutes: Math.max(1, Number(newStepMins) || 5),
                      };
                      updateRoutine(activeRoutine.id, { steps: [...activeRoutine.steps, step] });
                      setNewStepTitle('');
                    }}
                  >
                    <input
                      type="text"
                      value={newStepTitle}
                      onChange={(e) => setNewStepTitle(e.target.value)}
                      placeholder="Add exercise block…"
                      className="h-8 min-w-[160px] flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 text-xs text-[var(--text-primary)]"
                    />
                    <select
                      value={newStepCategory}
                      onChange={(e) => setNewStepCategory(e.target.value as RoutineStep['category'])}
                      className="h-8 min-w-[126px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-xs text-[var(--text-secondary)]"
                    >
                      <option value="warmup">Warm-Up</option>
                      <option value="technique">Technique</option>
                      <option value="song">Song Practice</option>
                      <option value="improvisation">Improvisation</option>
                      <option value="rest">Rest</option>
                    </select>
                    <input
                      type="number"
                      min={1}
                      max={60}
                      value={newStepMins}
                      onChange={(e) => setNewStepMins(e.target.value)}
                      aria-label="Duration in minutes"
                      className="h-8 w-14 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2 text-center font-mono text-xs text-[var(--text-primary)]"
                    />
                    <Button type="submit" size="md">
                      <Plus className="h-3.5 w-3.5" /> Add
                    </Button>
                  </form>
                </>
              ) : (
                <p className="py-10 text-center text-xs text-[var(--text-muted)]">
                  Create a practice routine on the left to get started.
                </p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
