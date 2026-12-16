import { PracticeTone } from '@/features/player/SongTone';
import { Eye as Visual, AudioWaveform, X } from 'lucide-react';
import { Visuals } from '@/features/stage/Visuals';
import { AudioSourceControl } from '@/features/player/AudioSourceControl';
import { LoopEditor, Tempo } from '@/features/player/TransportBar';
import {
  BookOpen,
  BookmarkPlus,
  CheckCircle2,
  Drum,
  Eye,
  EyeOff,
  Gauge,
  Guitar,
  Info,
  Music,
  Pause,
  Piano,
  Play,
  Sliders,
  Square,
  Trash2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { LessonGuidePanel } from '@/features/books/LessonGuidePanel';
import { useTranslation } from '@/i18n/useTranslation';
import { useAudioStore } from '@/stores/audioStore';
import { useBookStore } from '@/stores/bookStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { usePlayerStore } from '@/stores/playerStore';
import { PRACTICE_STATUS_LABELS, usePracticeStore } from '@/stores/practiceStore';
import { useUiStore, type InspectorTab } from '@/stores/uiStore';
import type { PracticeStatus } from '@/types/library';
import { cn } from '@/utils/cn';
import { formatTimeMs, rangeToMeasureNumbers, speedToBpm } from '@/utils/musicMath';

function TrackInstrumentIcon({ program, isPercussion }: { program: number; isPercussion: boolean }) {
  if (isPercussion) return <Drum className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />;
  if (program >= 0 && program <= 7)
    return <Piano className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />;
  if (program >= 24 && program <= 39)
    return <Guitar className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />;
  return <Music className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" />;
}

export function TrackMixerPanel() {
  const { t, isZh, masteryLabel } = useTranslation();
  const score = usePlayerStore((s) => s.score);
  const renderedTrackIndices = usePlayerStore((s) => s.renderedTrackIndices);
  const masterVolume = usePlayerStore((s) => s.masterVolume);
  const playbackRange = usePlayerStore((s) => s.playbackRange);
  const playbackSpeed = usePlayerStore((s) => s.playbackSpeed);
  const isPlayerReady = usePlayerStore((s) => s.isPlayerReady);
  const trainer = usePlayerStore((s) => s.trainer);

  const selectTrack = usePlayerStore((s) => s.selectTrack);
  const toggleTrackRendered = usePlayerStore((s) => s.toggleTrackRendered);
  const setTrackVolume = usePlayerStore((s) => s.setTrackVolume);
  const toggleTrackMute = usePlayerStore((s) => s.toggleTrackMute);
  const toggleTrackSolo = usePlayerStore((s) => s.toggleTrackSolo);
  const setTrackTranspose = usePlayerStore((s) => s.setTrackTranspose);
  const setMasterVolume = usePlayerStore((s) => s.setMasterVolume);
  const setLoopRangeTicks = usePlayerStore((s) => s.setLoopRangeTicks);
  const configureTrainer = usePlayerStore((s) => s.configureTrainer);
  const startTrainer = usePlayerStore((s) => s.startTrainer);
  const stopTrainer = usePlayerStore((s) => s.stopTrainer);

  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const activeTab = useLibraryStore((s) => s.tabs.find((t) => t.id === s.activeTabId));
  const updateTabMetadata = useLibraryStore((s) => s.updateTabMetadata);
  const activeStudy = useBookStore((s) => s.activeStudy);
  const isBookMode = Boolean(
    activeStudy && activeTabId === `book:${activeStudy.bookId}:${activeStudy.exercise.id}`,
  );
  const audioSourceMode = useAudioStore((s) => s.audioSourceMode);
  const boundBackingTrack = useAudioStore((s) => s.boundBackingTrack);
  const setAudioSourceMode = useAudioStore((s) => s.setAudioSourceMode);
  const isOriginalOnly = audioSourceMode === 'original';

  const inspectorTab = useUiStore((s) => s.inspectorTab);
  const setInspectorTab = useUiStore((s) => s.setInspectorTab);
  const inspectorWidth = useUiStore((s) => s.inspectorWidth);
  const setInspectorWidth = useUiStore((s) => s.setInspectorWidth);
  const pushToast = useUiStore((s) => s.pushToast);

  const activeSession = usePracticeStore((s) => s.activeSession);
  const savedLoops = usePracticeStore((s) => s.savedLoops);
  const startSession = usePracticeStore((s) => s.startSession);
  const pauseSession = usePracticeStore((s) => s.pauseSession);
  const resumeSession = usePracticeStore((s) => s.resumeSession);
  const completeSession = usePracticeStore((s) => s.completeSession);
  const recordSessionBpm = usePracticeStore((s) => s.recordSessionBpm);
  const recordSessionSection = usePracticeStore((s) => s.recordSessionSection);
  const saveLoopSection = usePracticeStore((s) => s.saveLoopSection);
  const updateLoopSection = usePracticeStore((s) => s.updateLoopSection);
  const deleteLoopSection = usePracticeStore((s) => s.deleteLoopSection);

  const [newLoopName, setNewLoopName] = useState('');
  const [tagDraft, setTagDraft] = useState('');
  const [sessionNowMs, setSessionNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    if (!activeSession || activeSession.isPaused) return;
    const id = window.setInterval(() => setSessionNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, [activeSession]);

  useEffect(() => {
    if (!activeSession || !score) return;
    const bpm = speedToBpm(score.tempo, playbackSpeed);
    recordSessionBpm(bpm);
  }, [activeSession, score, playbackSpeed, recordSessionBpm]);

  const songLoops = activeTabId ? savedLoops.filter((l) => l.tabId === activeTabId) : [];

  const handleStartResize = (startX: number) => {
    const startWidth = inspectorWidth;
    const onMove = (ev: MouseEvent) => {
      const delta = startX - ev.clientX;
      setInspectorWidth(startWidth + delta);
    };
    const onUp = () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  const elapsedSessionSeconds = (() => {
    if (!activeSession) return 0;
    const live =
      !activeSession.isPaused && activeSession.resumedAt
        ? Math.max(0, Math.floor((sessionNowMs - activeSession.resumedAt) / 1000))
        : 0;
    return activeSession.accumulatedSeconds + live;
  })();

  const handleSaveCurrentLoop = () => {
    if (!activeTabId || !score || !playbackRange) return;
    const bars = rangeToMeasureNumbers(score.measures, playbackRange);
    if (!bars) return;
    const label = newLoopName.trim() || `Bars ${bars.startBar}–${bars.endBar}`;
    saveLoopSection({
      tabId: activeTabId,
      name: label,
      startBar: bars.startBar,
      endBar: bars.endBar,
      startTick: playbackRange.startTick,
      endTick: playbackRange.endTick,
      mastery: 'learning',
      annotation: '',
    });
    setNewLoopName('');
    pushToast({ title: `Saved loop "${label}"`, variant: 'success' });
  };

  const trainerSpan = Math.max(1, trainer.targetBpm - trainer.startBpm);
  const trainerProgressPct = Math.min(
    100,
    Math.max(0, Math.round(((trainer.currentBpm - trainer.startBpm) / trainerSpan) * 100)),
  );

  const TABS: ReadonlyArray<{ id: InspectorTab; label: string; icon: typeof Sliders }> = isBookMode
    ? [
        { id: 'lesson', label: t('inspector.lesson'), icon: BookOpen },
        { id: 'mixer', label: isZh ? '音轨' : 'Tracks', icon: Sliders },
        { id: 'practice', label: t('inspector.practice'), icon: Gauge },
      ]
    : [
        { id: 'mixer', label: isZh ? '音轨' : 'Tracks', icon: Sliders },
        { id: 'practice', label: t('inspector.practice'), icon: Gauge },
        { id: 'info', label: t('inspector.info'), icon: Info },
      ];

  const allTabs: typeof TABS = [
    ...TABS,
    { id: 'audio', label: isZh ? '音频' : 'Audio', icon: AudioWaveform },
    { id: 'visuals', label: isZh ? '视觉' : 'Visuals', icon: Visual },
  ];
  const effectiveTab: InspectorTab =
    isBookMode && inspectorTab === 'info'
      ? 'lesson'
      : !isBookMode && inspectorTab === 'lesson'
        ? 'mixer'
        : inspectorTab;

  return (
    <aside
      aria-label={
        isBookMode ? 'Book lesson guide and studio inspector' : 'Track mixer and practice inspector'
      }
      data-testid="track-mixer-panel"
      style={{ width: `${inspectorWidth}px` }}
      className="relative flex h-full shrink-0 flex-col border-l border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      {/* Subtle Drag-to-Resize Handle */}
      <div
        role="separator"
        aria-orientation="vertical"
        aria-label="Resize inspector panel"
        onMouseDown={(e) => {
          e.preventDefault();
          handleStartResize(e.clientX);
        }}
        className="absolute inset-y-0 left-0 z-10 w-1 cursor-col-resize hover:bg-[var(--accent)]/50"
      />

      {/* Quiet Underline/Segmented Inspector Tabs */}
      <div className="panel-tabs flex h-11 shrink-0 items-center border-b border-[var(--border-subtle)] px-2">
        {allTabs.map(({ id, label, icon: Icon }) => {
          const active = effectiveTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setInspectorTab(id)}
              data-testid={`inspector-tab-${id}`}
              className={cn(
                'relative flex flex-1 items-center justify-center gap-1.5 py-2 text-[11px] font-medium transition-colors cursor-pointer',
                active
                  ? 'text-[var(--text-primary)]'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
              )}
            >
              <Icon className={cn('h-3.5 w-3.5', active && 'text-[var(--accent)]')} />
              <span>{label}</span>
              {active && (
                <span className="absolute inset-x-3 bottom-0 h-[2px] rounded-t bg-[var(--accent)]" />
              )}
            </button>
          );
        })}
        <button aria-label={t('common.close')} onClick={() => useUiStore.getState().setMixerOpen(false)}>
          <X size={15} />
        </button>
      </div>

      {effectiveTab === 'visuals' && <Visuals />}
      {effectiveTab === 'audio' && (
        <div className="audio-panel overflow-y-auto">
          <AudioSourceControl inline />
        </div>
      )}
      {/* TAB 0 (BOOK STUDY MODE): DEDICATED LESSON GUIDE READER */}
      {isBookMode && effectiveTab === 'lesson' && <LessonGuidePanel />}

      {/* TAB 1: FLAT HAIRLINE ABLETON-STYLE TRACK MIXER */}
      {effectiveTab === 'mixer' && (
        <div className="flex-1 overflow-y-auto">
          {/* Master Output Strip */}
          <div className="border-b border-[var(--border-subtle)] bg-[var(--bg-app)]/50 px-3.5 py-2.5">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('mixer.master')}
              </span>
              <span className="font-mono text-[var(--text-secondary)] tabular-nums">
                {Math.round(masterVolume * 100)}%
              </span>
            </div>
            <div className="mt-1.5 flex items-center gap-2">
              <button
                type="button"
                aria-label={masterVolume === 0 ? 'Unmute master' : 'Mute master'}
                onClick={() => setMasterVolume(masterVolume === 0 ? 1.0 : 0)}
                className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                {masterVolume === 0 ? (
                  <VolumeX className="h-3.5 w-3.5 text-[var(--danger)]" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
              <Slider
                value={masterVolume}
                min={0}
                max={1.5}
                step={0.05}
                ariaLabel="Master volume"
                onValueChange={setMasterVolume}
              />
            </div>
          </div>

          {/* Honest Original Audio Notice */}
          {isOriginalOnly && (
            <div
              data-testid="mixer-original-audio-notice"
              className="border-b border-[var(--border-subtle)] bg-[var(--accent-soft)]/60 px-3.5 py-2 text-[11px]"
            >
              <p className="font-medium text-[var(--text-primary)]">{t('mixer.originalActive')}</p>
              <p className="mt-0.5 text-[10.5px] leading-snug text-[var(--text-secondary)]">
                {t('mixer.originalNotice')}
              </p>
              <div className="mt-1.5 flex items-center gap-2">
                {boundBackingTrack && (
                  <button
                    type="button"
                    onClick={() => setAudioSourceMode('mix')}
                    className="font-medium text-[var(--accent)] hover:underline cursor-pointer"
                  >
                    {t('mixer.switchToMix')}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAudioSourceMode('synth')}
                  className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] hover:underline cursor-pointer"
                >
                  {t('mixer.switchToSynth')}
                </button>
              </div>
            </div>
          )}

          {!score ? (
            <p className="py-10 text-center text-xs text-[var(--text-muted)]">
              Load a tablature file to mix tracks.
            </p>
          ) : (
            <div className="divide-y divide-[var(--border-subtle)]">
              {score.tracks.map((track) => {
                const isRendered = renderedTrackIndices.includes(track.index);
                const volumePercent = Math.round(track.volume * 100);

                return (
                  <div
                    key={track.index}
                    data-testid={`mixer-track-${track.index}`}
                    className={cn(
                      'relative px-3.5 py-3 transition-colors',
                      isRendered
                        ? 'bg-[var(--bg-elevated)]/45'
                        : 'bg-transparent hover:bg-[var(--bg-elevated)]/25',
                    )}
                  >
                    {isRendered && (
                      <span
                        style={{ backgroundColor: track.colorHex }}
                        className="absolute inset-y-2 left-0 w-[2.5px] rounded-r"
                      />
                    )}

                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => selectTrack(track.index)}
                        data-testid={`select-track-${track.index}`}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                        title="Focus this track in the notation sheet"
                      >
                        <div className="flex items-center gap-1.5">
                          <TrackInstrumentIcon
                            program={track.instrumentProgram}
                            isPercussion={track.isPercussion}
                          />
                          <span className="truncate text-xs font-medium text-[var(--text-primary)]">
                            {track.name}
                          </span>
                        </div>
                        <p className="mt-0.5 pl-5 font-mono text-[10px] text-[var(--text-muted)]">
                          {track.tuningLabel}
                          {track.capo > 0 ? ` · Capo ${track.capo}` : ''}
                        </p>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => toggleTrackRendered(track.index)}
                          disabled={isRendered && renderedTrackIndices.length === 1}
                          aria-label={
                            isRendered ? `Hide ${track.name} notation` : `Show ${track.name} notation`
                          }
                          className={cn(
                            'flex h-6 w-6 items-center justify-center rounded transition-colors cursor-pointer disabled:opacity-35',
                            isRendered
                              ? 'bg-[var(--bg-elevated)] text-[var(--text-primary)]'
                              : 'text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
                          )}
                        >
                          {isRendered ? <Eye className="h-3 w-3" /> : <EyeOff className="h-3 w-3" />}
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleTrackMute(track.index)}
                          data-testid={`mute-track-${track.index}`}
                          aria-pressed={track.isMuted}
                          aria-label={`Mute ${track.name}`}
                          className={cn(
                            'flex h-6 w-6 items-center justify-center rounded font-mono text-[10px] font-semibold transition-colors cursor-pointer',
                            track.isMuted
                              ? 'bg-[var(--danger-soft)] text-[var(--danger)]'
                              : 'bg-[var(--bg-app)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]',
                          )}
                        >
                          M
                        </button>

                        <button
                          type="button"
                          onClick={() => toggleTrackSolo(track.index)}
                          data-testid={`solo-track-${track.index}`}
                          aria-pressed={track.isSolo}
                          aria-label={`Solo ${track.name}`}
                          className={cn(
                            'flex h-6 w-6 items-center justify-center rounded font-mono text-[10px] font-semibold transition-colors cursor-pointer',
                            track.isSolo
                              ? 'bg-[var(--accent)] text-white'
                              : 'bg-[var(--bg-app)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)]',
                          )}
                        >
                          S
                        </button>
                      </div>
                    </div>

                    {/* Volume & Inline Transpose */}
                    <div className="mt-2 flex items-center gap-2">
                      {track.isMuted || volumePercent === 0 ? (
                        <VolumeX className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                      ) : (
                        <Volume2 className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                      )}
                      <Slider
                        value={track.volume}
                        min={0}
                        max={1.5}
                        step={0.05}
                        ariaLabel={`${track.name} volume`}
                        onValueChange={(v) => setTrackVolume(track.index, v)}
                      />
                      <span className="w-8 text-right font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                        {volumePercent}%
                      </span>
                    </div>

                    {!track.isPercussion && (
                      <div className="mt-1.5 flex items-center justify-between text-[10px] text-[var(--text-muted)]">
                        <span>{t('mixer.transpose')}</span>
                        <div className="flex items-center gap-1 font-mono">
                          <button
                            type="button"
                            onClick={() => setTrackTranspose(track.index, track.transposeSemitones - 1)}
                            className="flex h-5 w-5 items-center justify-center rounded bg-[var(--bg-app)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-[var(--text-primary)] tabular-nums">
                            {track.transposeSemitones > 0
                              ? `+${track.transposeSemitones}`
                              : track.transposeSemitones}
                          </span>
                          <button
                            type="button"
                            onClick={() => setTrackTranspose(track.index, track.transposeSemitones + 1)}
                            className="flex h-5 w-5 items-center justify-center rounded bg-[var(--bg-app)] text-[var(--text-secondary)] hover:bg-[var(--bg-hover)] cursor-pointer"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 2: PRACTICE TOOLS (FLAT HAIRLINE SECTIONS) */}
      {effectiveTab === 'practice' && (
        <div className="flex-1 divide-y divide-[var(--border-subtle)] overflow-y-auto">
          <PracticeSettings />
          {/* Practice Session Recorder */}
          <div className="p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('mixer.practiceSession')}
              </span>
              {activeSession && (
                <span className="font-mono text-xs font-semibold text-[var(--accent)] tabular-nums">
                  {formatTimeMs(elapsedSessionSeconds * 1000)}
                </span>
              )}
            </div>

            {!activeSession ? (
              <div className="mt-2">
                <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                  {t('mixer.sessionHint')}
                </p>
                <Button
                  variant="accent"
                  size="sm"
                  className="mt-2.5 w-full"
                  data-testid="start-practice-session-btn"
                  onClick={() => {
                    const bpm = score ? speedToBpm(score.tempo, playbackSpeed) : 120;
                    startSession({
                      tabId: activeTabId,
                      tabTitle: score?.title ?? activeTab?.title ?? 'Free Practice',
                      artist: score?.artist ?? activeTab?.artist ?? 'OpenTab',
                      bpm,
                    });
                    pushToast({ title: t('mixer.startSession'), variant: 'info' });
                  }}
                >
                  <Play className="h-3 w-3 fill-current" />
                  {t('mixer.startSession')}
                </Button>
              </div>
            ) : (
              <div className="mt-2.5 space-y-2">
                <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                  <span className="truncate">{activeSession.tabTitle}</span>
                  <span className="font-mono tabular-nums">Max {activeSession.maxBpm} BPM</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  <Button
                    variant="default"
                    size="sm"
                    onClick={activeSession.isPaused ? resumeSession : pauseSession}
                  >
                    {activeSession.isPaused ? (
                      <>
                        <Play className="h-3 w-3" /> Resume
                      </>
                    ) : (
                      <>
                        <Pause className="h-3 w-3" /> Pause
                      </>
                    )}
                  </Button>
                  <Button
                    variant="accent"
                    size="sm"
                    data-testid="complete-practice-session-btn"
                    onClick={() => {
                      const rec = completeSession();
                      if (rec) {
                        pushToast({
                          title: 'Practice session saved',
                          description: `${formatTimeMs(rec.durationSeconds * 1000)} · Peak ${rec.maxBpm} BPM`,
                          variant: 'success',
                        });
                      }
                    }}
                  >
                    <CheckCircle2 className="h-3 w-3" /> Finish
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Progressive Speed Trainer */}
          <div data-testid="progressive-speed-trainer" className="p-3.5">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('mixer.progressiveRamp')}
              </span>
              {trainer.enabled && (
                <span className="font-mono text-[10.5px] font-semibold text-[var(--accent)] tabular-nums">
                  {trainer.isResting ? 'Resting…' : `${trainer.currentBpm} BPM`}
                </span>
              )}
            </div>

            <div className="mt-2.5 grid grid-cols-2 gap-2 text-[11px]">
              <label className="space-y-1">
                <span className="text-[10px] text-[var(--text-muted)]">{t('mixer.startBpm')}</span>
                <input
                  type="number"
                  value={trainer.startBpm}
                  disabled={trainer.enabled}
                  onChange={(e) => configureTrainer({ startBpm: Number(e.target.value) })}
                  className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[var(--text-muted)]">{t('mixer.targetBpm')}</span>
                <input
                  type="number"
                  value={trainer.targetBpm}
                  disabled={trainer.enabled}
                  onChange={(e) => configureTrainer({ targetBpm: Number(e.target.value) })}
                  className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[var(--text-muted)]">{t('mixer.stepBpm')}</span>
                <input
                  type="number"
                  value={trainer.stepBpm}
                  disabled={trainer.enabled}
                  onChange={(e) => configureTrainer({ stepBpm: Number(e.target.value) })}
                  className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </label>
              <label className="space-y-1">
                <span className="text-[10px] text-[var(--text-muted)]">{t('mixer.repsPerLevel')}</span>
                <input
                  type="number"
                  value={trainer.repsPerLevel}
                  disabled={trainer.enabled}
                  onChange={(e) => configureTrainer({ repsPerLevel: Number(e.target.value) })}
                  className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 font-mono text-xs text-[var(--text-primary)]"
                />
              </label>
              <label>
                {isZh ? '休息秒数' : 'Rest (seconds)'}
                <input
                  className="block w-full p-2 bg-[var(--bg-app)]"
                  type="number"
                  min={0}
                  max={15}
                  value={trainer.restSeconds}
                  disabled={trainer.enabled}
                  onChange={(e) => configureTrainer({ restSeconds: Number(e.target.value) })}
                />
              </label>
            </div>

            {trainer.enabled && (
              <div className="mt-2.5 space-y-1">
                <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)]">
                  <span>
                    {isZh ? '循环' : 'Rep'} {trainer.currentRep + 1} / {trainer.repsPerLevel}
                  </span>
                  <span>{trainerProgressPct}%</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                  <div
                    style={{ width: `${trainerProgressPct}%` }}
                    className="h-full bg-[var(--accent)] transition-all"
                  />
                </div>
              </div>
            )}

            <Button
              variant={trainer.enabled ? 'danger' : 'default'}
              size="sm"
              disabled={!isPlayerReady || !score}
              onClick={trainer.enabled ? stopTrainer : startTrainer}
              data-testid="trainer-toggle-button"
              className="mt-3 w-full"
            >
              {trainer.enabled ? (
                <>
                  <Square className="h-3 w-3 fill-current" /> {t('mixer.stopRamp')}
                </>
              ) : (
                <>
                  <Gauge className="h-3.5 w-3.5" /> {t('mixer.startRamp')}
                </>
              )}
            </Button>
          </div>

          {/* Saved Loops & Section Mastery */}
          <div className="p-3.5">
            <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              {t('mixer.savedSections')}
            </span>

            {playbackRange ? (
              <div className="mt-2 flex gap-1.5">
                <input
                  type="text"
                  value={newLoopName}
                  onChange={(e) => setNewLoopName(e.target.value)}
                  placeholder={t('mixer.sectionNamePlaceholder')}
                  className="h-7 min-w-0 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 text-xs text-[var(--text-primary)]"
                />
                <Button variant="default" size="sm" onClick={handleSaveCurrentLoop} title="Save loop">
                  <BookmarkPlus className="h-3.5 w-3.5" />
                </Button>
              </div>
            ) : (
              <p className="mt-1.5 text-[11px] leading-relaxed text-[var(--text-muted)]">
                {t('mixer.savedHint')}
              </p>
            )}

            {songLoops.length > 0 && (
              <div className="mt-2.5 divide-y divide-[var(--border-subtle)]">
                {songLoops.map((loop) => (
                  <div key={loop.id} className="py-2.5 text-xs">
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => {
                          setLoopRangeTicks({ startTick: loop.startTick, endTick: loop.endTick });
                          recordSessionSection(loop.name);
                          pushToast({ title: `Looping "${loop.name}"`, variant: 'info' });
                        }}
                        className="truncate font-medium text-[var(--text-primary)] hover:text-[var(--accent)] cursor-pointer"
                      >
                        {loop.name}
                      </button>
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono text-[10px] text-[var(--text-muted)]">
                          B{loop.startBar}–{loop.endBar}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteLoopSection(loop.id)}
                          aria-label={`Delete ${loop.name}`}
                          className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>

                    <select
                      aria-label={`Mastery status for ${loop.name}`}
                      value={loop.mastery}
                      onChange={(e) =>
                        updateLoopSection(loop.id, { mastery: e.target.value as PracticeStatus })
                      }
                      className="mt-1.5 h-6 w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] text-[10.5px] text-[var(--text-secondary)]"
                    >
                      {Object.keys(PRACTICE_STATUS_LABELS).map((val) => (
                        <option key={val} value={val}>
                          {masteryLabel(val as PracticeStatus)}
                        </option>
                      ))}
                    </select>

                    <input
                      type="text"
                      value={loop.annotation}
                      onChange={(e) => updateLoopSection(loop.id, { annotation: e.target.value })}
                      placeholder="Fingering / picking note…"
                      className="mt-1.5 h-6 w-full rounded border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 text-[10.5px] text-[var(--text-secondary)] placeholder:text-[var(--text-muted)]"
                    />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 3: SONG METADATA, STATUS & PERSONAL NOTES */}
      {!isBookMode && effectiveTab === 'info' && (
        <div className="flex-1 divide-y divide-[var(--border-subtle)] overflow-y-auto text-xs">
          {score && (
            <dl className="space-y-2 p-3.5">
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--text-muted)]">Title</dt>
                <dd className="truncate font-medium text-[var(--text-primary)]">{score.title}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--text-muted)]">Artist</dt>
                <dd className="truncate text-[var(--text-secondary)]">{score.artist}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--text-muted)]">Tempo</dt>
                <dd className="font-mono text-[var(--text-secondary)]">{score.tempo} BPM</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-[var(--text-muted)]">Measures</dt>
                <dd className="font-mono text-[var(--text-secondary)]">{score.measures.length}</dd>
              </div>
              {activeTab?.genre && (
                <div className="flex justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Genre</dt>
                  <dd className="text-[var(--text-secondary)]">{activeTab.genre}</dd>
                </div>
              )}
              {activeTab && (
                <div className="pt-1">
                  <dt className="text-[var(--text-muted)]">License</dt>
                  <dd className="mt-0.5 text-[11px] leading-relaxed text-[var(--text-secondary)]">
                    {activeTab.license}
                  </dd>
                </div>
              )}
            </dl>
          )}

          {activeTab && (
            <div className="space-y-3.5 p-3.5">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {t('mixer.songMastery')}
                </span>
                <select
                  value={activeTab.practiceStatus}
                  onChange={(e) =>
                    void updateTabMetadata(activeTab.id, {
                      practiceStatus: e.target.value as PracticeStatus,
                    })
                  }
                  className="h-7 w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] text-xs text-[var(--text-primary)]"
                >
                  {Object.entries(PRACTICE_STATUS_LABELS).map(([val, lbl]) => (
                    <option key={val} value={val}>
                      {lbl}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">Tags</span>
                <div className="mt-1.5 flex flex-wrap gap-1">
                  {activeTab.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded bg-[var(--bg-elevated)] px-1.5 py-0.5 font-mono text-[10px] text-[var(--text-secondary)]"
                    >
                      #{tag}
                      <button
                        type="button"
                        onClick={() =>
                          void updateTabMetadata(activeTab.id, {
                            tags: activeTab.tags.filter((t) => t !== tag),
                          })
                        }
                        className="text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                      >
                        ×
                      </button>
                    </span>
                  ))}
                </div>
                <form
                  className="mt-1.5 flex gap-1.5"
                  onSubmit={(e) => {
                    e.preventDefault();
                    const cleaned = tagDraft.trim().toLowerCase().replace(/^#/, '');
                    if (!cleaned || activeTab.tags.includes(cleaned)) return;
                    void updateTabMetadata(activeTab.id, { tags: [...activeTab.tags, cleaned] });
                    setTagDraft('');
                  }}
                >
                  <input
                    type="text"
                    value={tagDraft}
                    onChange={(e) => setTagDraft(e.target.value)}
                    placeholder="Add tag…"
                    className="h-7 flex-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2 text-xs text-[var(--text-primary)]"
                  />
                  <Button type="submit" size="sm">
                    {t('mixer.add')}
                  </Button>
                </form>
              </div>

              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[var(--text-secondary)]">
                  {t('mixer.personalNotes')}
                </span>
                <textarea
                  rows={4}
                  value={activeTab.notes}
                  onChange={(e) => void updateTabMetadata(activeTab.id, { notes: e.target.value })}
                  placeholder="Tone settings, transitions, reminders…"
                  className="w-full rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] p-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-strong)] focus:outline-none"
                />
              </label>
            </div>
          )}
        </div>
      )}
    </aside>
  );
}

function PracticeSettings() {
  const { isZh, t } = useTranslation();
  const volume = usePlayerStore((s) => s.metronomeVolume);
  const bpm = usePlayerStore((s) => Math.round(s.playbackSpeed * s.position.originalTempo));
  const count = usePlayerStore((s) => s.countInEnabled);
  const a = usePlayerStore.getState();
  return (
    <div className="practice-options">
      <PracticeTone />
      <LoopEditor panel />
      <label>
        BPM
        <input
          type="number"
          className="w-14 bg-[var(--bg-app)] text-center"
          key={bpm}
          defaultValue={bpm}
          onBlur={(e) => {
            if (+e.target.value > 0)
              a.setPlaybackSpeed(+e.target.value / usePlayerStore.getState().position.originalTempo);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') e.currentTarget.blur();
          }}
        />
      </label>
      <button
        onClick={() => {
          const bar = usePlayerStore.getState().position.currentBarIndex + 1;
          a.setLoopMeasures(bar, bar);
        }}
      >
        {isZh ? '循环当前小节' : 'Loop current measure'}
      </button>
      <label>
        {t('transport.click')}
        <input
          type="range"
          min=".1"
          max="1"
          step=".05"
          value={volume}
          onChange={(e) => a.setMetronomeVolume(+e.target.value)}
        />
      </label>
      <button aria-pressed={count} onClick={a.toggleCountIn}>
        {t('transport.countIn')}
      </button>
      <Tempo />
    </div>
  );
}
