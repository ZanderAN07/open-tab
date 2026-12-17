import { useState } from 'react';
import { Headphones } from 'lucide-react';
import { useTranslation } from '@/i18n/useTranslation';
import { usePlayerStore } from '@/stores/playerStore';
import { useAudioStore } from '@/stores/audioStore';
import { useLive, monitor } from '@/features/live/session';
import { TONE_PRESETS } from '@/engines/guitarToneChain';
import { orderedPoints } from '@/utils/syncMap';
import type { SyncPoint, TonePresetId } from '@/types/music';
import './audioTools.css';

export function Monitor({ studio = false }: { studio?: boolean }) {
  const { t } = useTranslation();
  const on = useLive((s) => s.status === 'on'),
    enabled = useLive((s) => s.monitor),
    tone = useLive((s) => s.monitorTone);
  return (
    <div className="ot-monitor">
      <div>
        <label>
          <Headphones size={14} />
          {t('audio.monitor')}
          <input
            type="checkbox"
            data-testid={studio ? 'studio-monitor' : 'live-monitor'}
            disabled={!on}
            checked={enabled}
            onChange={(e) => monitor(e.target.checked, tone)}
          />
        </label>
        {on && (
          <select
            aria-label={t('audio.monitorTone')}
            data-testid={studio ? 'studio-monitor-tone' : 'live-monitor-tone'}
            value={tone}
            onChange={(e) => monitor(enabled, e.target.value as TonePresetId)}
          >
            {TONE_PRESETS.slice(1, 5).map((v) => (
              <option key={v.id} value={v.id}>
                {v.shortLabel}
              </option>
            ))}
          </select>
        )}
      </div>
      <p>{!on && studio ? t('audio.connect') : t('audio.safe')}</p>
    </div>
  );
}

export function StudioTools() {
  const { t } = useTranslation();
  const level = useAudioStore((s) => s.autoLevel);
  return (
    <div className="ot-tools">
      <label>
        {t('audio.autoLevel')}
        <input
          type="checkbox"
          data-testid="auto-level"
          checked={level}
          onChange={(e) => useAudioStore.getState().setAutoLevel(e.target.checked)}
        />
      </label>
      <Monitor studio />
    </div>
  );
}

export function TapSync() {
  const { t } = useTranslation();
  const backing = useAudioStore((s) => s.boundBackingTrack);
  const offset = useAudioStore((s) => s.syncOffsetMs);
  const mode = useAudioStore((s) => s.audioSourceMode);
  const status = useAudioStore((s) => s.syncSave);
  const save = useAudioStore((s) => s.setSyncPoints);
  const bar = usePlayerStore((s) => s.position.currentBarIndex);
  const [error, setError] = useState(false);
  if (!backing) return null;
  const points = backing.syncPoints ?? [];
  function update(list: SyncPoint[]) {
    const valid = orderedPoints(list);
    const invalid =
      valid.length !== list.length ||
      valid.some((p) => p.audioTimeMs + offset < 0 || p.audioTimeMs + offset > backing!.durationMs);
    setError(invalid);
    if (!invalid) save(valid);
  }
  function mark() {
    const s = usePlayerStore.getState();
    const ms = s.engine?.getBackingTimeMs();
    if (ms == null) {
      setError(true);
      return;
    }
    const barIndex = s.position.currentBarIndex;
    update([
      ...points.filter((p) => p.barIndex !== barIndex),
      { barIndex, audioTimeMs: ms - offset },
    ]);
  }
  return (
    <details className="ot-sync">
      <summary data-testid="sync-expand">{t('audio.drift')}</summary>
      <p>{t('audio.markHint')}</p>
      <div>
        <button type="button" data-testid="sync-mark" disabled={mode === 'synth'} onClick={mark}>
          {t('audio.mark')} · {bar + 1}
        </button>
        <button
          type="button"
          disabled={!points.length}
          data-testid="sync-clear"
          onClick={() => update([])}
        >
          {t('audio.clear')}
        </button>
      </div>
      {status !== 'idle' && (
        <p aria-live="polite" data-testid="sync-status">
          {status === 'saved'
            ? t('live.saved')
            : status === 'saving'
              ? t('audio.saving')
              : t('audio.saveError')}
        </p>
      )}
      {error && <p role="alert">{t('audio.invalid')}</p>}
      {points.map((p) => (
        <div key={p.barIndex} data-testid={'sync-point-' + p.barIndex}>
          <span>
            {t('audio.bar')} {p.barIndex + 1}
          </span>
          <output>{p.audioTimeMs + offset} ms</output>
          {[-20, 20].map((d) => (
            <button
              type="button"
              key={d}
              onClick={() =>
                update(points.map((q) => (q === p ? { ...q, audioTimeMs: q.audioTimeMs + d } : q)))
              }
            >
              {d > 0 ? '+20' : '−20'}
            </button>
          ))}
          <button
            type="button"
            aria-label={t('audio.removePoint') + ' ' + (p.barIndex + 1)}
            onClick={() => update(points.filter((q) => q !== p))}
          >
            ×
          </button>
        </div>
      ))}
    </details>
  );
}
