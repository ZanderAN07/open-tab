import {
  ChevronLeft,
  ChevronRight,
  Guitar,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  Square,
  Timer,
  Volume2,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { useTranslation } from '@/i18n/useTranslation';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import { cn } from '@/utils/cn';
import {
  MAX_PLAYBACK_SPEED,
  MIN_PLAYBACK_SPEED,
  formatTimeMs,
  rangeToMeasureNumbers,
  speedToBpm,
} from '@/utils/musicMath';

const SPEED_PRESETS = [0.5, 0.75, 1.0, 1.25] as const;

export function TransportBar() {
  const { t } = useTranslation();
  const status = usePlayerStore((s) => s.status);
  const isPlayerReady = usePlayerStore((s) => s.isPlayerReady);
  const score = usePlayerStore((s) => s.score);
  const position = usePlayerStore((s) => s.position);
  const playbackSpeed = usePlayerStore((s) => s.playbackSpeed);
  const isLooping = usePlayerStore((s) => s.isLooping);
  const playbackRange = usePlayerStore((s) => s.playbackRange);
  const pendingLoopA = usePlayerStore((s) => s.pendingLoopA);
  const metronomeEnabled = usePlayerStore((s) => s.metronomeEnabled);
  const metronomeVolume = usePlayerStore((s) => s.metronomeVolume);
  const countInEnabled = usePlayerStore((s) => s.countInEnabled);
  const trainer = usePlayerStore((s) => s.trainer);

  const playPause = usePlayerStore((s) => s.playPause);
  const stop = usePlayerStore((s) => s.stop);
  const restart = usePlayerStore((s) => s.restart);
  const prevMeasure = usePlayerStore((s) => s.prevMeasure);
  const nextMeasure = usePlayerStore((s) => s.nextMeasure);
  const seekToTime = usePlayerStore((s) => s.seekToTime);
  const setPlaybackSpeed = usePlayerStore((s) => s.setPlaybackSpeed);
  const setTargetBpm = usePlayerStore((s) => s.setTargetBpm);
  const toggleLoop = usePlayerStore((s) => s.toggleLoop);
  const setLoopMeasures = usePlayerStore((s) => s.setLoopMeasures);
  const markLoopPointA = usePlayerStore((s) => s.markLoopPointA);
  const markLoopPointB = usePlayerStore((s) => s.markLoopPointB);
  const clearLoopRange = usePlayerStore((s) => s.clearLoopRange);
  const toggleMetronome = usePlayerStore((s) => s.toggleMetronome);
  const setMetronomeVolume = usePlayerStore((s) => s.setMetronomeVolume);
  const toggleCountIn = usePlayerStore((s) => s.toggleCountIn);

  const fretboardOpen = useUiStore((s) => s.fretboardOpen);
  const toggleFretboard = useUiStore((s) => s.toggleFretboard);

  const baseTempo = score?.tempo ?? position.originalTempo ?? 120;
  const effectiveBpm = speedToBpm(baseTempo, playbackSpeed);
  const speedPercent = Math.round(playbackSpeed * 100);
  const totalBars = score?.measures.length ?? 0;
  const currentBar = totalBars > 0 ? Math.min(totalBars, position.currentBarIndex + 1) : 0;
  const currentBeat = totalBars > 0 ? position.currentBeatIndex + 1 : 0;

  const [bpmDraft, setBpmDraft] = useState<string | null>(null);
  const [loopStartDraft, setLoopStartDraft] = useState<string | null>(null);
  const [loopEndDraft, setLoopEndDraft] = useState<string | null>(null);

  const activeLoopBars = score ? rangeToMeasureNumbers(score.measures, playbackRange) : null;
  const displayedBpm = bpmDraft ?? String(effectiveBpm);
  const displayedLoopStart =
    loopStartDraft ?? String(activeLoopBars ? activeLoopBars.startBar : 1);
  const displayedLoopEnd =
    loopEndDraft ??
    String(activeLoopBars ? activeLoopBars.endBar : Math.min(4, Math.max(1, totalBars)));

  const progressRatio =
    position.endTimeMs > 0
      ? Math.min(1, Math.max(0, position.currentTimeMs / position.endTimeMs))
      : 0;

  const loopStartPercent =
    playbackRange && position.endTick > 0
      ? Math.min(100, Math.max(0, (playbackRange.startTick / position.endTick) * 100))
      : null;
  const loopEndPercent =
    playbackRange && position.endTick > 0
      ? Math.min(100, Math.max(0, (playbackRange.endTick / position.endTick) * 100))
      : null;

  const commitBpm = () => {
    const parsed = Number(displayedBpm);
    if (Number.isFinite(parsed) && parsed > 0) {
      setTargetBpm(parsed);
    }
    setBpmDraft(null);
  };

  const applyMeasureLoop = (startStr: string, endStr: string) => {
    const start = Number(startStr);
    const end = Number(endStr);
    if (Number.isFinite(start) && Number.isFinite(end) && totalBars > 0) {
      setLoopMeasures(start, Math.max(start, end));
    }
    setLoopStartDraft(null);
    setLoopEndDraft(null);
  };

  return (
    <footer
      aria-label="Playback and practice controls"
      data-testid="transport-bar"
      className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)]"
    >
      {/* Full-bleed precision timeline scrubber */}
      <div className="relative flex h-2.5 items-center px-3 pt-0.5">
        <div
          role="slider"
          tabIndex={0}
          aria-label="Playback timeline"
          aria-valuemin={0}
          aria-valuemax={Math.round(position.endTimeMs)}
          aria-valuenow={Math.round(position.currentTimeMs)}
          data-testid="timeline-scrubber"
          onClick={(e) => {
            if (position.endTimeMs <= 0) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width));
            seekToTime(ratio * position.endTimeMs);
          }}
          className="relative h-1 w-full cursor-pointer overflow-hidden rounded-full bg-[var(--border-subtle)] transition-[height] hover:h-1.5"
        >
          {loopStartPercent !== null && loopEndPercent !== null && (
            <div
              data-testid="timeline-loop-indicator"
              style={{
                left: `${loopStartPercent}%`,
                width: `${Math.max(1, loopEndPercent - loopStartPercent)}%`,
              }}
              className="absolute top-0 h-full bg-[var(--accent)]/35"
            />
          )}
          <div
            style={{ width: `${progressRatio * 100}%` }}
            className="absolute left-0 top-0 h-full bg-[var(--accent)] transition-[width] duration-75"
          />
        </div>
      </div>

      {/* Balanced 3-zone DAW transport dock */}
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2">
        {/* Zone 1: Primary Transport + Timecode */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={restart}
            disabled={!isPlayerReady}
            aria-label="Restart"
            title="Restart"
            data-testid="restart-button"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={prevMeasure}
            disabled={!isPlayerReady || totalBars === 0}
            aria-label="Previous measure"
            title="Previous measure"
            data-testid="prev-measure-button"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <Button
            variant="accent"
            size="icon"
            onClick={playPause}
            disabled={!isPlayerReady}
            aria-label={status === 'playing' ? 'Pause' : 'Play'}
            title="Play / Pause (Space)"
            data-testid="play-pause-button"
            className="h-8 w-8 rounded-full"
          >
            {status === 'playing' ? (
              <Pause className="h-3.5 w-3.5 fill-current" />
            ) : (
              <Play className="h-3.5 w-3.5 translate-x-[1px] fill-current" />
            )}
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={nextMeasure}
            disabled={!isPlayerReady || totalBars === 0}
            aria-label="Next measure"
            title="Next measure"
            data-testid="next-measure-button"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="ghost"
            size="icon-sm"
            onClick={stop}
            disabled={!isPlayerReady}
            aria-label="Stop"
            title="Stop"
            data-testid="stop-button"
          >
            <Square className="h-3 w-3 fill-current" />
          </Button>

          <div className="ml-2 flex flex-col font-mono leading-tight">
            <span
              data-testid="time-readout"
              className="text-[11px] font-medium text-[var(--text-primary)] tabular-nums"
            >
              {formatTimeMs(position.currentTimeMs)}{' '}
              <span className="text-[var(--text-muted)]">/ {formatTimeMs(position.endTimeMs)}</span>
            </span>
            <span
              data-testid="bar-readout"
              className="text-[10px] text-[var(--text-muted)] tabular-nums"
            >
              {totalBars > 0
                ? t('transport.barBeat', { bar: currentBar, total: totalBars, beat: currentBeat })
                : 'Ready'}
              {trainer.enabled ? ` · ${trainer.currentBpm}→${trainer.targetBpm}` : ''}
            </span>
          </div>
        </div>

        {/* Zone 2: Tempo & Speed (Zero duplicate highlight noise) */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex h-7 items-center rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-0.5">
            <button
              type="button"
              onClick={() => setPlaybackSpeed(playbackSpeed - 0.05)}
              disabled={playbackSpeed <= MIN_PLAYBACK_SPEED}
              aria-label="Decrease playback speed"
              data-testid="speed-decrease"
              className="flex h-6 w-6 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
            >
              <Minus className="h-3 w-3" />
            </button>

            <span
              data-testid="speed-readout"
              className="w-10 text-center font-mono text-[11px] font-semibold text-[var(--text-primary)] tabular-nums"
            >
              {speedPercent}%
            </span>

            <button
              type="button"
              onClick={() => setPlaybackSpeed(playbackSpeed + 0.05)}
              disabled={playbackSpeed >= MAX_PLAYBACK_SPEED}
              aria-label="Increase playback speed"
              data-testid="speed-increase"
              className="flex h-6 w-6 items-center justify-center rounded text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
            >
              <Plus className="h-3 w-3" />
            </button>
          </div>

          <div className="hidden h-7 items-center gap-0.5 rounded-md bg-[var(--bg-app)] p-0.5 sm:flex">
            {SPEED_PRESETS.map((preset) => {
              const isCurrent = Math.abs(playbackSpeed - preset) < 0.01;
              return (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setPlaybackSpeed(preset)}
                  data-testid={`speed-preset-${Math.round(preset * 100)}`}
                  className={cn(
                    'h-6 rounded px-1.5 font-mono text-[10px] transition-colors cursor-pointer tabular-nums',
                    isCurrent
                      ? 'bg-[var(--bg-surface)] font-semibold text-[var(--text-primary)] shadow-2xs'
                      : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                  )}
                >
                  {preset === 1 ? '1×' : `${Math.round(preset * 100)}%`}
                </button>
              );
            })}
          </div>

          <label className="flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-2">
            <input
              type="number"
              min={Math.round(baseTempo * MIN_PLAYBACK_SPEED)}
              max={Math.round(baseTempo * MAX_PLAYBACK_SPEED)}
              value={displayedBpm}
              onChange={(e) => setBpmDraft(e.target.value)}
              onBlur={commitBpm}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  commitBpm();
                  e.currentTarget.blur();
                }
              }}
              aria-label="Custom BPM"
              data-testid="bpm-input"
              className="w-9 bg-transparent text-right font-mono text-[11.5px] font-semibold text-[var(--text-primary)] focus:outline-none tabular-nums"
            />
            <span className="font-mono text-[10px] text-[var(--text-muted)]">BPM</span>
          </label>
        </div>

        {/* Zone 3: Loop, Metronome & Count-in */}
        <div className="flex flex-wrap items-center gap-1.5">
          <div className="flex h-7 items-center gap-0.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-0.5">
            <Button
              variant={isLooping ? 'accent-soft' : 'ghost'}
              size="sm"
              onClick={toggleLoop}
              aria-pressed={isLooping}
              title="Toggle loop (L)"
              data-testid="loop-toggle-button"
              className="h-6 border-0 px-2"
            >
              <Repeat className="h-3 w-3" />
              <span className="hidden md:inline">{t('transport.loop')}</span>
            </Button>

            <button
              type="button"
              onClick={markLoopPointA}
              disabled={!score}
              title="Set loop point A at playhead"
              data-testid="loop-point-a"
              className={cn(
                'h-5 w-5 rounded font-mono text-[10px] font-semibold transition-colors cursor-pointer disabled:opacity-35',
                pendingLoopA !== null
                  ? 'bg-[var(--accent-soft)] text-[var(--accent)]'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
              )}
            >
              A
            </button>

            <button
              type="button"
              onClick={markLoopPointB}
              disabled={!score}
              title="Set loop point B at playhead"
              data-testid="loop-point-b"
              className="h-5 w-5 rounded font-mono text-[10px] font-semibold text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] disabled:opacity-35 cursor-pointer"
            >
              B
            </button>

            {totalBars > 0 && (
              <div className="hidden items-center gap-1 border-l border-[var(--border-subtle)] pl-1.5 pr-0.5 xl:flex">
                <span className="text-[10px] text-[var(--text-secondary)]">{t('transport.bars')}</span>
                <input
                  type="number"
                  min={1}
                  max={totalBars}
                  value={displayedLoopStart}
                  onChange={(e) => setLoopStartDraft(e.target.value)}
                  onBlur={() => applyMeasureLoop(displayedLoopStart, displayedLoopEnd)}
                  aria-label="Loop start bar"
                  data-testid="loop-start-bar"
                  className="h-5 w-8 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center font-mono text-[10.5px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
                <span className="text-[10px] text-[var(--text-muted)]">–</span>
                <input
                  type="number"
                  min={1}
                  max={totalBars}
                  value={displayedLoopEnd}
                  onChange={(e) => setLoopEndDraft(e.target.value)}
                  onBlur={() => applyMeasureLoop(displayedLoopStart, displayedLoopEnd)}
                  aria-label="Loop end bar"
                  data-testid="loop-end-bar"
                  className="h-5 w-8 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-center font-mono text-[10.5px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => applyMeasureLoop(displayedLoopStart, displayedLoopEnd)}
                  data-testid="apply-bar-loop-button"
                  className="h-5 rounded px-1.5 text-[10px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  {t('transport.set')}
                </button>
              </div>
            )}

            {(playbackRange || pendingLoopA !== null) && (
              <button
                type="button"
                onClick={clearLoopRange}
                aria-label="Clear loop range"
                data-testid="clear-loop-button"
                className="flex h-5 w-5 items-center justify-center rounded text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          <div className="flex h-7 items-center gap-1 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] px-0.5">
            <Button
              variant={metronomeEnabled ? 'accent-soft' : 'ghost'}
              size="sm"
              onClick={toggleMetronome}
              aria-pressed={metronomeEnabled}
              title="Toggle metronome click (M)"
              data-testid="metronome-toggle-button"
              className="h-6 border-0 px-2"
            >
              <Timer className="h-3 w-3" />
              <span className="hidden md:inline">{t('transport.click')}</span>
            </Button>
            {metronomeEnabled && (
              <div className="flex w-14 items-center gap-1 pr-1">
                <Volume2 className="h-3 w-3 shrink-0 text-[var(--text-muted)]" />
                <Slider
                  value={metronomeVolume}
                  min={0.1}
                  max={1}
                  step={0.05}
                  ariaLabel="Metronome volume"
                  onValueChange={setMetronomeVolume}
                />
              </div>
            )}
          </div>

          <Button
            variant={countInEnabled ? 'accent-soft' : 'default'}
            size="sm"
            onClick={toggleCountIn}
            aria-pressed={countInEnabled}
            title="Play 1-bar count-in before starting"
            data-testid="count-in-toggle-button"
            className="h-7 px-2 font-mono text-[10.5px]"
          >
            {t('transport.countIn')}
          </Button>

          <Button
            variant={fretboardOpen ? 'active' : 'ghost'}
            size="icon-sm"
            onClick={toggleFretboard}
            aria-label="Toggle fretboard"
            title="Toggle Virtual Fretboard"
            className="h-7 w-7 sm:hidden"
          >
            <Guitar className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>
    </footer>
  );
}
