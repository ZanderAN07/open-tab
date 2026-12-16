import {
  ChevronLeft,
  ChevronRight,
  Gauge,
  Metronome,
  Minus,
  Pause,
  Play,
  Plus,
  Repeat,
  RotateCcw,
  RotateCw,
  SkipBack,
  Square,
  Volume2,
  X,
  SlidersHorizontal,
  Guitar,
  AudioWaveform,
} from 'lucide-react';
import { useState, useEffect } from 'react';
import { useTranslation } from '@/i18n/useTranslation';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import { rangeToMeasureNumbers, speedToBpm, bpmToSpeed } from '@/utils/musicMath';
import { Timeline } from './Timeline';

export function LoopEditor({ panel = false }: { panel?: boolean }) {
  const { t, isZh } = useTranslation();
  const score = usePlayerStore((s) => s.score),
    range = usePlayerStore((s) => s.playbackRange);
  const bars = score && rangeToMeasureNumbers(score.measures, range);
  const count = score?.measures.length ?? 0;
  const [a, setStart] = useState(''),
    [b, setEnd] = useState('');
  const { setLoopMeasures } = usePlayerStore.getState();
  if (!count) return null;
  const start = a || String(bars?.startBar ?? 1),
    end = b || String(bars?.endBar ?? Math.min(count, 4));
  return (
    <form
      className="bar-editor"
      onSubmit={(e) => {
        e.preventDefault();
        setLoopMeasures(+start, Math.max(+start, +end));
        setStart('');
        setEnd('');
      }}
    >
      {t('transport.bars')}
      <input
        type="number"
        min={1}
        max={count}
        aria-label={isZh ? '起始小节' : 'Loop start bar'}
        data-testid={panel ? undefined : 'loop-start-bar'}
        value={start}
        onChange={(e) => setStart(e.target.value)}
      />
      –
      <input
        type="number"
        min={1}
        max={count}
        aria-label={isZh ? '结束小节' : 'Loop end bar'}
        data-testid={panel ? undefined : 'loop-end-bar'}
        value={end}
        onChange={(e) => setEnd(e.target.value)}
      />
      <button data-testid={panel ? undefined : 'apply-bar-loop-button'}>{t('transport.set')}</button>
    </form>
  );
}
export function Tempo() {
  const speed = usePlayerStore((s) => s.playbackSpeed);
  const { setPlaybackSpeed } = usePlayerStore.getState();
  const { t } = useTranslation();
  return (
    <div className="tempo-options">
      <input
        aria-label={t('stage.speed')}
        type="range"
        min=".25"
        max="2"
        step=".01"
        value={speed}
        onChange={(e) => setPlaybackSpeed(+e.target.value)}
      />
      {[25, 50, 60, 75, 80, 90, 100, 125, 150, 200].map((v) => (
        <button
          key={v}
          aria-pressed={Math.round(speed * 100) === v}
          data-testid={'speed-preset-' + v}
          onClick={() => setPlaybackSpeed(v / 100)}
        >
          {v}%
        </button>
      ))}
    </div>
  );
}
function TrainerStatus() {
  const r = usePlayerStore((s) => s.trainer);
  const { isZh, t } = useTranslation();
  const [seconds, set] = useState(0);
  useEffect(() => {
    if (!r.isResting) return;
    const update = () => set(Math.max(0, Math.ceil(((r.restUntil ?? 0) - Date.now()) / 1000)));
    update();
    const timer = setInterval(update, 200);
    return () => clearInterval(timer);
  }, [r.isResting, r.restUntil]);
  const levels = Math.ceil((r.targetBpm - r.startBpm) / r.stepBpm) + 1;
  if (!r.enabled)
    return r.completedLevels >= levels && r.currentRep === r.repsPerLevel ? (
      <div className="training">
        {isZh ? '练习完成' : 'Training complete'} · {r.targetBpm} BPM{' '}
        <button aria-label={t('common.close')} onClick={() => usePlayerStore.getState().stopTrainer()}>
          <X size={16} />
        </button>
      </div>
    ) : null;
  return (
    <div className="training">
      <strong>{isZh ? '渐进变速' : 'Speed trainer'}</strong> {r.currentBpm} → {r.targetBpm} BPM
      <span>
        {isZh ? '循环' : 'Rep'} {r.currentRep + 1}/{r.repsPerLevel}
      </span>
      <span>
        {isZh ? '档' : 'Level'} {r.completedLevels + 1}/{levels}
      </span>
      <progress max={levels} value={r.completedLevels + r.currentRep / r.repsPerLevel} />
      {r.isResting && (
        <b>
          {isZh ? '休息' : 'Rest'} {seconds}s
        </b>
      )}
      <button onClick={usePlayerStore.getState().stopTrainer}>{t('transport.stop')}</button>
    </div>
  );
}
export function TransportBar() {
  const { t, isZh } = useTranslation();
  const status = usePlayerStore((s) => s.status),
    ready = usePlayerStore((s) => s.isPlayerReady);
  const speed = usePlayerStore((s) => s.playbackSpeed),
    loop = usePlayerStore((s) => s.isLooping),
    range = usePlayerStore((s) => s.playbackRange),
    pending = usePlayerStore((s) => s.pendingLoopA);
  const volume = usePlayerStore((s) => s.masterVolume),
    metro = usePlayerStore((s) => s.metronomeEnabled),
    count = usePlayerStore((s) => s.countInEnabled);
  const measures = usePlayerStore((s) => s.score?.measures);
  const base = usePlayerStore((s) => s.position.originalTempo || s.score?.tempo || 120);
  const bar = usePlayerStore((s) => s.position.currentBarIndex);
  const beat = usePlayerStore((s) => {
    const m = measures?.[bar];
    return m
      ? Math.max(
          0,
          Math.floor(((s.position.currentTick - m.startTick) * m.timeSignatureDenominator) / 3840),
        ) % m.timeSignatureNumerator
      : 0;
  });
  const [draft, setDraft] = useState<string | null>(null);

  const a = usePlayerStore.getState(),
    ui = useUiStore.getState();
  const play = t(status === 'playing' ? 'transport.pause' : 'transport.play');
  const buttons = [
    [SkipBack, t('transport.restart'), a.restart, 'restart-button'],
    [ChevronLeft, t('transport.prevBar'), a.prevMeasure, 'prev-measure-button'],
    [RotateCcw, '−5s', () => a.seekByDeltaMs(-5000), 'seek-back'],
    [status === 'playing' ? Pause : Play, play, a.playPause, 'play-pause-button'],
    [RotateCw, '+5s', () => a.seekByDeltaMs(5000), 'seek-forward'],
    [ChevronRight, t('transport.nextBar'), a.nextMeasure, 'next-measure-button'],
    [Square, t('transport.stop'), a.stop, 'stop-button'],
  ] as const;
  return (
    <footer data-testid="transport-bar" className="dock">
      <TrainerStatus />
      <Timeline />
      <div className="dock-controls">
        <div className="play-controls">
          {buttons.map(([Icon, title, run, id]) => (
            <button
              key={id}
              title={title}
              aria-label={title}
              data-testid={id}
              disabled={!ready}
              onClick={run}
            >
              <Icon size={id === 'play-pause-button' ? 20 : 16} />
            </button>
          ))}
          <button
            data-testid="bar-readout"
            className="bar-number"
            title={isZh ? '循环当前小节' : 'Loop current measure'}
            onClick={() => a.setLoopMeasures(bar + 1, bar + 1)}
          >
            {t('transport.bars')} {bar + 1}/{measures?.length ?? 0}
          </button>
        </div>
        <div className="speed">
          <button
            data-testid="speed-decrease"
            aria-label="−5%"
            onClick={() => a.setPlaybackSpeed(speed - 0.05)}
          >
            <Minus size={14} />
          </button>
          <button data-testid="speed-readout" popoverTarget="speed-menu">
            {Math.round(speed * 100)}%
          </button>
          <button
            data-testid="speed-increase"
            aria-label="+5%"
            onClick={() => a.setPlaybackSpeed(speed + 0.05)}
          >
            <Plus size={14} />
          </button>
          <div popover="auto" id="speed-menu">
            <Tempo />
          </div>
          <label>
            <input
              aria-label={isZh ? '自定义 BPM' : 'Custom BPM'}
              data-testid="bpm-input"
              type="number"
              value={draft ?? speedToBpm(base, speed)}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              onBlur={() => {
                if (draft && +draft > 0) a.setPlaybackSpeed(bpmToSpeed(+draft, base));
                setDraft(null);
              }}
            />{' '}
            BPM
          </label>
          <button
            className="original"
            onClick={() => a.setPlaybackSpeed(1)}
            title={isZh ? '原速' : 'Original tempo'}
          >
            / {base}
          </button>
        </div>
        <div className="loop-controls">
          <button
            title={isZh ? '设置起点 [' : 'Set loop start ['}
            data-testid="loop-point-a"
            aria-pressed={pending !== null}
            onClick={a.markLoopPointA}
          >
            A
          </button>
          <button
            title={isZh ? '设置终点 ]' : 'Set loop end ]'}
            data-testid="loop-point-b"
            onClick={a.markLoopPointB}
          >
            B
          </button>
          <button
            data-testid="loop-toggle-button"
            aria-pressed={loop}
            onClick={a.toggleLoop}
            aria-label={t('transport.loop')}
          >
            <Repeat size={16} />
            <span>{t('transport.loop')}</span>
          </button>
          {(range || pending !== null) && (
            <button
              data-testid="clear-loop-button"
              aria-label={t('transport.clear')}
              onClick={a.clearLoopRange}
            >
              <X size={15} />
            </button>
          )}
          <LoopEditor />
        </div>
        <div className="click-controls">
          <button
            aria-label={t('transport.click')}
            data-testid="metronome-toggle-button"
            aria-pressed={metro}
            onClick={a.toggleMetronome}
          >
            <Metronome size={17} />
            <span>{t('transport.click')}</span>
            {metro && status === 'playing' && <i key={bar + '-' + beat} />}
          </button>
          <button data-testid="count-in-toggle-button" aria-pressed={count} onClick={a.toggleCountIn}>
            {t('transport.countIn')}
          </button>
        </div>
        <div className="dock-tools">
          <label>
            <Volume2 size={16} />
            <input
              aria-label={t('mixer.master')}
              type="range"
              min="0"
              max="1.5"
              step=".01"
              value={volume}
              onChange={(e) => a.setMasterVolume(+e.target.value)}
            />
          </label>
          <button onClick={() => ui.setInspectorTab('mixer')}>
            <Guitar size={16} />
            {isZh ? '音轨' : 'Tracks'}
          </button>
          <button data-testid="practice-trigger" onClick={() => ui.setInspectorTab('practice')}>
            <Gauge size={16} />
            {t('inspector.practice')}
          </button>
          <button onClick={() => ui.setInspectorTab('audio')}>
            <AudioWaveform size={16} />
            {isZh ? '音频' : 'Audio'}
          </button>
          <button onClick={() => ui.setInspectorTab('visuals')}>
            <SlidersHorizontal size={16} />
            {isZh ? '视觉' : 'Visuals'}
          </button>
        </div>
      </div>
    </footer>
  );
}
