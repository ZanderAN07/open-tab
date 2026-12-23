import { PortraitContext } from '@/hooks/useMobilePortrait';
import { useLive } from '@/features/live/session';
import { LiveButton } from '@/features/live/LivePlay';
import {
  ChevronLeft,
  ChevronUp,
  ListMusic,
  Timer,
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
import { useContext, useState, useEffect } from 'react';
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
        if (!panel) e.currentTarget.closest<HTMLElement>('[popover]')?.hidePopover();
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
      <button data-testid={panel ? undefined : 'apply-bar-loop-button'}>
        {t('transport.set')}
      </button>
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
        <button
          aria-label={t('common.close')}
          onClick={() => usePlayerStore.getState().stopTrainer()}
        >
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
  const fretboard = useUiStore((s) => s.fretboardOpen);
  const stage = useUiStore((s) => s.preferences.playerView === 'stage');
  const speedLabel =
    (Number.isInteger(speed) ? speed.toFixed(1) : +speed.toFixed(2)) +
    '× · ' +
    speedToBpm(base, speed) +
    ' BPM';
  const loopLabel = isZh ? '设置循环区间' : 'Edit loop range';
  const toneLabel = isZh ? '音色与音源' : 'Tone & SoundFont';
  const buttons = [
    [SkipBack, t('transport.restart'), a.restart, 'restart-button'],
    [ChevronLeft, t('transport.prevBar'), a.prevMeasure, 'prev-measure-button'],
    [RotateCcw, '−5s', () => a.seekByDeltaMs(-5000), 'seek-back'],
    [status === 'playing' ? Pause : Play, play, a.playPause, 'play-pause-button'],
    [RotateCw, '+5s', () => a.seekByDeltaMs(5000), 'seek-forward'],
    [ChevronRight, t('transport.nextBar'), a.nextMeasure, 'next-measure-button'],
    [Square, t('transport.stop'), a.stop, 'stop-button'],
  ] as const;
  const tempo = (
    <>
      {' '}
      <div className="tempo-edit">
        <button
          data-testid="speed-decrease"
          aria-label="−5%"
          onClick={() => a.setPlaybackSpeed(speed - 0.05)}
        >
          <Minus size={14} />
        </button>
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
        <button
          data-testid="speed-increase"
          aria-label="+5%"
          onClick={() => a.setPlaybackSpeed(speed + 0.05)}
        >
          <Plus size={14} />
        </button>
      </div>
      <Tempo />
    </>
  );
  const volumeControl = (
    <label>
      {t('mixer.master')} <output>{Math.round(volume * 100)}%</output>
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
  );
  const portrait = useContext(PortraitContext);
  const live = useLive((s) => s.status === 'on');
  const training = usePlayerStore((s) => s.trainer.enabled);
  const tools = isZh ? '练习工具' : 'Practice tools';
  function transportButton([Icon, label, run, id]: (typeof buttons)[number]) {
    return (
      <button key={id} data-testid={id} aria-label={label} disabled={!ready} onClick={run}>
        <Icon size={22} />
      </button>
    );
  }
  function closeTools() {
    document.getElementById('phone-tools')?.hidePopover();
  }
  if (portrait)
    return (
      <footer data-testid="transport-bar" className="dock phone-dock">
        <TrainerStatus />
        <div className="phone-clock">
          <Timeline />
          <button data-testid="bar-readout" onClick={() => a.setLoopMeasures(bar + 1, bar + 1)}>
            {isZh ? '小节' : 'Bar'} {bar + 1}/{measures?.length ?? 0}
          </button>
          <button data-testid="speed-readout" popoverTarget="phone-tools">
            <span>{speedLabel}</span>
          </button>
        </div>
        <div className="phone-controls">
          {transportButton(buttons[1])}
          <button
            data-testid="loop-toggle-button"
            aria-pressed={loop}
            aria-label={t('transport.loop')}
            onClick={a.toggleLoop}
          >
            <Repeat size={20} />
          </button>
          {transportButton(buttons[3])}
          {transportButton(buttons[5])}
          <button data-testid="practice-trigger" aria-label={tools} popoverTarget="phone-tools">
            <SlidersHorizontal size={20} />
            {(metro || live || training) && <i />}
          </button>
        </div>
        <div className="studio-menu" popover="auto" id="phone-tools" aria-label={tools}>
          <div className="sheet-title">
            <strong>{tools}</strong>
            <button aria-label={t('common.close')} onClick={closeTools}>
              <X size={18} />
            </button>
          </div>
          <strong>
            {t('stage.speed')} · {speedLabel}
          </strong>
          {tempo}
          <div className="sheet-title">
            <strong>A–B · {loopLabel}</strong>
            <button
              data-testid="clear-loop-button"
              disabled={!range && pending === null}
              onClick={a.clearLoopRange}
            >
              {t('transport.clear')}
            </button>
          </div>
          <LoopEditor />
          <div className="tool-grid">
            <button
              data-testid="loop-point-a"
              aria-pressed={pending !== null}
              onClick={a.markLoopPointA}
            >
              A · {isZh ? '起点' : 'Start'}
            </button>
            <button data-testid="loop-point-b" onClick={a.markLoopPointB}>
              B · {isZh ? '终点' : 'End'}
            </button>
            <button
              data-testid="metronome-toggle-button"
              aria-pressed={metro}
              onClick={a.toggleMetronome}
            >
              <Metronome size={16} />
              {isZh ? '节拍器' : 'Metronome'}
            </button>
            <button
              data-testid="count-in-toggle-button"
              aria-pressed={count}
              onClick={a.toggleCountIn}
            >
              <Timer size={16} />
              {t('transport.countIn')}
            </button>
            <LiveButton />
            {(
              [
                ['practice', Gauge, isZh ? '渐进变速' : 'Speed trainer'],
                ['mixer', ListMusic, isZh ? '混音器' : 'Track mixer'],
                ['audio', AudioWaveform, isZh ? '音频工作室' : 'Audio Studio'],
                ['visuals', SlidersHorizontal, isZh ? '视觉' : 'Visuals'],
              ] as const
            ).map(([tab, Icon, label]) => (
              <button
                key={tab}
                onClick={() => {
                  closeTools();
                  ui.setInspectorTab(tab);
                }}
              >
                <Icon size={16} />
                {label}
              </button>
            ))}
            <button
              data-testid="toggle-fretboard-button"
              aria-pressed={!stage && fretboard}
              onClick={() => {
                if (stage) ui.updatePreferences({ playerView: 'tab' });
                ui.setFretboardOpen(stage || !fretboard);
                closeTools();
              }}
            >
              <Guitar size={16} />
              {t('notation.fretboard')}
            </button>
          </div>
          {volumeControl}
          <div className="phone-controls">
            {[buttons[0], buttons[2], buttons[4], buttons[6]].map(transportButton)}
          </div>
        </div>
      </footer>
    );
  return (
    <footer data-testid="transport-bar" className="dock">
      <TrainerStatus />

      <div className="dock-controls">
        <div className="time-zone">
          <div className="clock-stack">
            <Timeline />
            <button
              data-testid="bar-readout"
              className="bar-number"
              title={isZh ? '循环当前小节' : 'Loop current measure'}
              onClick={() => a.setLoopMeasures(bar + 1, bar + 1)}
            >
              {isZh ? '小节' : 'Bar'} {bar + 1}/{measures?.length ?? 0} · {isZh ? '拍' : 'Beat'}{' '}
              {beat + 1}
            </button>
          </div>
          <button data-testid="speed-readout" popoverTarget="speed-menu" title={t('stage.speed')}>
            {speedLabel}
            <ChevronUp size={12} />
          </button>
          <div popover="auto" id="speed-menu" className="studio-menu">
            {tempo}
          </div>
        </div>
        <div className="play-controls">
          {buttons.map(([Icon, title, run, id]) => (
            <button
              key={id}
              title={id === 'play-pause-button' ? title + ' (Space)' : title}
              aria-label={title}
              data-testid={id}
              disabled={!ready}
              onClick={run}
            >
              <Icon size={id === 'play-pause-button' ? 20 : 16} />
            </button>
          ))}
        </div>
        <div className="dock-tools">
          <LiveButton />
          <div className="loop-controls">
            <button
              data-testid="loop-toggle-button"
              aria-pressed={loop}
              onClick={a.toggleLoop}
              aria-label={t('transport.loop')}
              title={t('transport.loop') + ' (L)'}
            >
              <Repeat size={17} />
            </button>
            <button
              data-testid="loop-options"
              popoverTarget="loop-menu"
              aria-label={loopLabel}
              title={loopLabel}
            >
              {pending !== null ? 'A' : <ChevronUp size={13} />}
            </button>
            {(range || pending !== null) && (
              <button
                data-testid="clear-loop-button"
                aria-label={t('transport.clear')}
                title={t('transport.clear')}
                onClick={a.clearLoopRange}
              >
                <X size={14} />
              </button>
            )}
            <div className="studio-menu" popover="auto" id="loop-menu">
              <strong>{loopLabel}</strong>
              <div className="markers">
                <button
                  title={isZh ? '设置起点 [' : 'Set loop start ['}
                  data-testid="loop-point-a"
                  aria-pressed={pending !== null}
                  onClick={a.markLoopPointA}
                >
                  A · {isZh ? '起点' : 'Start'} [
                </button>
                <button
                  title={isZh ? '设置终点 ]' : 'Set loop end ]'}
                  data-testid="loop-point-b"
                  onClick={a.markLoopPointB}
                >
                  B · {isZh ? '终点' : 'End'} ]
                </button>
              </div>
              <LoopEditor />
            </div>
          </div>
          <div className="click-controls">
            <button
              aria-label={t('transport.click')}
              title={t('transport.click') + ' (M)'}
              data-testid="metronome-toggle-button"
              aria-pressed={metro}
              onClick={a.toggleMetronome}
            >
              <Metronome size={17} />
              {metro && status === 'playing' && <i key={bar + '-' + beat} />}
            </button>
            <button
              data-testid="count-in-toggle-button"
              aria-label={t('transport.countIn')}
              title={t('transport.countIn')}
              aria-pressed={count}
              onClick={a.toggleCountIn}
            >
              <Timer size={16} />
            </button>
          </div>
          {!stage && (
            <button
              data-testid="toggle-fretboard-button"
              title={t('notation.fretboard')}
              aria-label={t('notation.fretboard')}
              aria-pressed={fretboard}
              onClick={ui.toggleFretboard}
            >
              <Guitar size={17} />
            </button>
          )}
          <button
            className="compact-tool"
            title={isZh ? '音轨' : 'Tracks'}
            aria-label={isZh ? '音轨' : 'Tracks'}
            onClick={() => ui.setInspectorTab('mixer')}
          >
            <ListMusic size={17} />
          </button>
          <button
            data-testid="practice-trigger"
            title={t('inspector.practice')}
            aria-label={t('inspector.practice')}
            onClick={() => ui.setInspectorTab('practice')}
          >
            <Gauge size={17} />
            <span>{t('inspector.practice')}</span>
          </button>
          <button
            title={toneLabel}
            aria-label={toneLabel}
            onClick={() => ui.setInspectorTab('audio')}
          >
            <AudioWaveform size={17} />
          </button>
          <button
            className="compact-tool"
            title={isZh ? '视觉' : 'Visuals'}
            aria-label={isZh ? '视觉' : 'Visuals'}
            onClick={() => ui.setInspectorTab('visuals')}
          >
            <SlidersHorizontal size={16} />
          </button>
          <button
            data-testid="volume-trigger"
            popoverTarget="volume-menu"
            title={t('mixer.master')}
            aria-label={t('mixer.master')}
          >
            <Volume2 size={17} />
          </button>
          <div className="studio-menu" id="volume-menu" popover="auto">
            {volumeControl}
          </div>
        </div>
      </div>
    </footer>
  );
}
