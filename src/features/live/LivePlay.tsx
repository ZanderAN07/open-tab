import { Monitor } from '@/features/player/AudioTools';
import { useEffect, useRef } from 'react';
import { AudioLines, Headphones, Repeat, X, Mic } from 'lucide-react';
import { useTranslation } from '@/i18n/useTranslation';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import { frequencyToNoteInfo, midiToFrequencyHz } from '@/utils/pitchDetection';
import type { Summary } from '@/engines/performanceScorer';
import { useLive, configure, enable, disable, devices, feedback, calibrate } from './session';
import './live.css';

export function LiveButton() {
  const { t } = useTranslation();
  const on = useLive((s) => s.status === 'on');
  return (
    <button
      className="live-button"
      data-testid="live-trigger"
      title={t('live.play')}
      aria-label={t('live.play')}
      aria-pressed={on}
      popoverTarget="live-setup"
    >
      <AudioLines size={16} />
      <span>{t('live.play')}</span>
    </button>
  );
}

function Setup() {
  const { t } = useTranslation();
  const o = useLive((s) => s.options),
    status = useLive((s) => s.status),
    list = useLive((s) => s.devices),
    calibration = useLive((s) => s.calibration),
    empty = useLive((s) => s.empty),
    waiting = useLive((s) => s.waiting);
  const playing = usePlayerStore((s) => s.status === 'playing');
  const on = status === 'on';
  const meter = useRef<HTMLMeterElement>(null),
    levels = useRef<HTMLOutputElement>(null);
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!on) {
      if (meter.current) meter.current.value = -90;
      if (levels.current) levels.current.dataset.clip = 'false';
      return;
    }
    const timer = setInterval(() => {
      const f = feedback.frame;
      if (!box.current?.matches(':popover-open') || !f || !meter.current || !levels.current) return;
      const db = (v: number) => Math.max(-90, Math.round(20 * Math.log10(v)));
      meter.current.value = db(f.rms);
      const clip = performance.now() < feedback.clip;
      levels.current.textContent =
        (clip ? t('live.clip') + ' · ' : '') +
        'RMS ' +
        db(f.rms) +
        ' · Peak ' +
        db(f.peak) +
        ' dBFS';
      levels.current.dataset.clip = String(clip);
    }, 65);
    return () => clearInterval(timer);
  }, [on, t]);
  const calibrating = calibration !== null && calibration >= 0 && calibration < 4;
  const slider = (
    key: 'inputLatencyMs' | 'gateDb' | 'gainDb',
    label: string,
    min: number,
    max: number,
    unit: string,
  ) => (
    <label className="live-slider">
      {label}
      <input
        data-testid={'live-' + key}
        type="range"
        aria-label={label}
        min={min}
        max={max}
        value={o[key]}
        onChange={(e) => configure({ [key]: +e.target.value })}
      />
      <output>
        {o[key]} {unit}
      </output>
    </label>
  );
  return (
    <div
      ref={box}
      id="live-setup"
      data-testid="live-setup"
      role="dialog"
      aria-label={t('live.title')}
      popover="auto"
      className="studio-menu live-panel"
      onToggle={(e) => {
        if (e.newState === 'open') void devices();
      }}
    >
      <header>
        <AudioLines size={19} />
        <h2>{t('live.play')}</h2>
        <button popoverTarget="live-setup" popoverTargetAction="hide" aria-label={t('live.close')}>
          <X size={17} />
        </button>
      </header>
      <div className="live-line">
        <label>
          {status === 'pending' ? t('live.pending') : t('live.enable')}
          <input
            type="checkbox"
            role="switch"
            data-testid="live-enable"
            checked={on || status === 'pending'}
            onChange={(e) => (e.target.checked ? void enable() : disable())}
          />
        </label>
      </div>
      {status === 'error' && (
        <p role="alert" data-testid="live-error">
          {t('live.error')}
        </p>
      )}
      {empty && <p>{t('live.empty')}</p>}
      <div className="live-devices">
        <label>
          {t('live.device')}
          <select
            data-testid="live-device"
            value={o.deviceId}
            onChange={(e) => configure({ deviceId: e.target.value })}
          >
            <option value="">{t('live.default')}</option>
            {list
              .filter((d) => d.deviceId)
              .map((d, i) => (
                <option key={d.deviceId} value={d.deviceId}>
                  {d.label || t('live.device') + ' ' + (i + 1)}
                </option>
              ))}
          </select>
        </label>
        <label>
          {t('live.channel')}
          <select
            data-testid="live-channel"
            value={o.channel}
            onChange={(e) => configure({ channel: e.target.value as typeof o.channel })}
          >
            <option value="1">Ch 1</option>
            <option value="2">Ch 2</option>
            <option value="mix">{t('live.mix')}</option>
          </select>
        </label>
      </div>
      <p>
        <Headphones size={14} />
        {t('live.headphones')}
      </p>
      <div className="level">
        <Mic size={14} />
        <meter
          ref={meter}
          min={-90}
          max={0}
          low={-75}
          high={-3}
          optimum={-18}
          value={-90}
          aria-label="RMS"
        />
        <output ref={levels}>{on ? '…' : 'RMS — · Peak — dBFS'}</output>
      </div>
      {slider('gainDb', t('live.gain'), -24, 30, 'dB')}
      {slider('gateDb', t('live.gate'), -80, -15, 'dBFS')}
      <Monitor />
      <div className="live-devices live-section">
        <label>
          {t('live.mode')}
          <select
            data-testid="live-mode"
            value={o.mode}
            onChange={(e) => configure({ mode: e.target.value as typeof o.mode })}
          >
            <option value="score">{t('live.score')}</option>
            <option value="wait">{t('live.wait')}</option>
          </select>
        </label>
        <label>
          {t('live.strict')}
          <select
            data-testid="live-strictness"
            value={o.strictness}
            onChange={(e) => configure({ strictness: e.target.value as typeof o.strictness })}
          >
            {(['relaxed', 'standard', 'pro'] as const).map((v) => (
              <option key={v} value={v}>
                {t(`live.${v}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p>{t(o.mode === 'wait' ? 'live.hint' : 'live.continuous')}</p>
      <div className="live-line">
        <label>
          {t('live.mute')}
          <input
            type="checkbox"
            data-testid="live-mute"
            checked={o.mute}
            onChange={(e) => configure({ mute: e.target.checked })}
          />
        </label>
      </div>
      <div className="live-section">
        {slider('inputLatencyMs', t('live.latency'), 0, 150, 'ms')}
      </div>
      <div className="live-cal">
        <p>{calibration === -1 ? t('live.retry') : t('live.guide')}</p>
        <button
          disabled={!on || playing || calibrating || waiting}
          onClick={calibrate}
          data-testid="live-calibrate"
        >
          {calibrating ? calibration + ' / 4' : t('live.calibrate')}
          {calibration === 4 ? ' · ' + t('live.saved') : ''}
        </button>
      </div>
    </div>
  );
}

function LiveChip() {
  const { t } = useTranslation();
  const stats = useLive((s) => s.stats),
    waiting = useLive((s) => s.waiting);
  const line = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const timer = setInterval(() => {
      const f = feedback.frame,
        target = feedback.target;
      if (!line.current) return;
      let text = '';
      if (waiting && target) {
        const pitches = target.pitches.map(
          (n) => frequencyToNoteInfo(midiToFrequencyHz(n)).fullName,
        );
        const hasPitch = f?.midiFloat != null && f.clarity >= 0.82;
        const cents = hasPitch ? Math.round((f.midiFloat! - target.pitches[0]!) * 100) : 0;
        text =
          (hasPitch && pitches.length === 1
            ? t('live.played') +
              ' ' +
              frequencyToNoteInfo(f.frequencyHz).fullName +
              ' (' +
              (cents > 0 ? '+' : '') +
              cents +
              '¢) · '
            : '') +
          t('live.aim') +
          ' ' +
          pitches.join(' + ');
      } else if (feedback.grade && performance.now() < feedback.until)
        text = t(`live.${feedback.grade}`);
      line.current.textContent = text;
    }, 60);
    return () => clearInterval(timer);
  }, [waiting, t]);
  return (
    <div className="live-chip" data-testid="live-chip">
      <span>
        <i />
        {stats ? stats.accuracy + '% · ' + stats.combo + '×' : t('live.ready')}
      </span>
      <div ref={line} />
    </div>
  );
}

function Report({ value: v }: { value: Summary }) {
  const { t } = useTranslation();
  const close = () => useLive.setState({ summary: null });
  const start = v.hardest[0];
  const end = start && v.hardest.includes(start + 1) ? start + 1 : start;
  return (
    <section
      className="live-panel live-report"
      role="dialog"
      aria-label={t('live.summary')}
      data-testid="live-summary"
    >
      <header>
        <h2>{t('live.summary')}</h2>
        <button aria-label={t('live.close')} onClick={close}>
          <X size={16} />
        </button>
      </header>
      <strong>{v.accuracy}%</strong> {t('live.accuracy')} · {v.count} ♩
      <dl>
        {(
          [
            ['pitch', v.pitch + '%'],
            ['combo', v.maxCombo + '×'],
            ['perfect', v.perfect],
            ['miss', v.miss],
            ['early', v.early],
            ['late', v.late],
            [
              'time',
              v.average === null
                ? '—'
                : (v.average > 0 ? '+' : '') +
                  v.average +
                  ' ms ' +
                  (v.average === 0 ? '' : t(v.average > 0 ? 'live.late' : 'live.early')),
            ],
          ] as const
        ).map(([key, value]) => (
          <div key={key}>
            <dt>{t(`live.${key}`)}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      {start && end && (
        <>
          <p>
            {t('live.weak')} · {v.hardest.join(', ')}
          </p>
          <button
            className="live-loop"
            onClick={() => {
              close();
              usePlayerStore.getState().setLoopMeasures(start, end);
            }}
          >
            <Repeat size={14} />
            {t('live.hardest')} · {t('live.bars')} {start}
            {end !== start ? '–' + end : ''}
          </button>
        </>
      )}
    </section>
  );
}
export function LiveLayer() {
  const on = useLive((s) => s.status === 'on');
  const summary = useLive((s) => s.summary);
  const cinema = useUiStore((s) => s.isFullscreen);
  useEffect(() => () => disable(false), []);
  useEffect(() => {
    document.getElementById('live-setup')?.hidePopover?.();
  }, [cinema]);
  return (
    <>
      <Setup />
      {on && <LiveChip />}
      {summary && <Report value={summary} />}
    </>
  );
}
export function LiveHistory() {
  const history = useLive((s) => s.history);
  const { t } = useTranslation();
  const entries = Object.entries(history).sort(([, a], [, b]) => b.date - a.date);
  return entries.length ? (
    <details className="live-history">
      <summary>
        {t('live.history')} · {entries.length}
      </summary>
      {entries.map(([key, e]) => (
        <div key={key}>
          <span>{e.title}</span>
          <span>
            {t('live.last')} {e.last}% · {t('live.best')} {e.best}% · {e.attempts}×
          </span>
        </div>
      ))}
    </details>
  ) : null;
}
