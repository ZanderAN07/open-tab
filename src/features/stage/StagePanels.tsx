import { useTranslation } from '@/i18n/useTranslation';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import { useAudioStore } from '@/stores/audioStore';
import type { UserPreferences } from '@/types/settings';

export function StageSettings({ vertical, reduced }: { vertical: boolean; reduced: boolean }) {
  const { t, isZh, toggleLanguage } = useTranslation();
  const prefs = useUiStore((s) => s.preferences),
    update = useUiStore((s) => s.updatePreferences);
  const switches = [
    ['stageGhost', 'ghost'],
    ['stageNumbers', 'numbers'],
    ['stageZoom', 'zoom'],
    ['stageVibration', 'vibration'],
    ['stageExpressive', 'expressive'],
    ['fretboardLeftHanded', 'left'],
  ] as const;
  return (
    <>
      <label>
        {t('stage.frame')}
        <select
          value={vertical ? 'vertical' : 'wide'}
          onChange={(e) => update({ stageFrame: e.target.value as UserPreferences['stageFrame'] })}
        >
          {(['wide', 'vertical'] as const).map((v) => (
            <option key={v} value={v}>
              {t(`stage.${v}`)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('stage.wood')}
        <select
          value={prefs.stageWood}
          onChange={(e) => update({ stageWood: e.target.value as UserPreferences['stageWood'] })}
        >
          {(['maple', 'rosewood', 'ebony'] as const).map((v) => (
            <option key={v} value={v}>
              {t(`stage.${v}`)}
            </option>
          ))}
        </select>
      </label>
      <label>
        {t('stage.camera')}
        <select
          value={prefs.stageCamera}
          onChange={(e) =>
            update({ stageCamera: e.target.value as UserPreferences['stageCamera'] })
          }
        >
          {(['cinematic', 'horizontal', 'fixed'] as const).map((v) => (
            <option key={v} value={v}>
              {t(`stage.${v}`)}
            </option>
          ))}
        </select>
      </label>
      {switches.map(([key, name]) => (
        <label key={key}>
          {t(`stage.${name}`)}
          <input
            type="checkbox"
            checked={prefs[key]}
            onChange={() => update({ [key]: !prefs[key] })}
          />
        </label>
      ))}
      <label>
        {t('stage.motion')}
        <input
          type="range"
          min="0"
          max="1.4"
          step=".1"
          value={reduced ? 0 : prefs.stageMotion}
          disabled={reduced}
          onChange={(e) => update({ stageMotion: +e.target.value })}
        />
      </label>
      {reduced && <p>{t('stage.reduced')}</p>}
      <label>
        {t('stage.glow')}
        <input
          type="range"
          min="0"
          max="1.6"
          step=".1"
          value={prefs.stageGlow}
          onChange={(e) => update({ stageGlow: +e.target.value })}
        />
      </label>
      <label>
        {t('topbar.languageSwitch')}
        <button onClick={toggleLanguage}>{isZh ? 'EN' : '中文'}</button>
      </label>
    </>
  );
}

export function StagePractice() {
  const { t } = useTranslation();
  const mode = useAudioStore((s) => s.audioSourceMode),
    bound = useAudioStore((s) => s.boundBackingTrack),
    embedded = useAudioStore((s) => s.hasEmbeddedBackingTrack);
  const trainer = usePlayerStore((s) => s.trainer),
    metro = usePlayerStore((s) => s.metronomeEnabled),
    pending = usePlayerStore((s) => s.pendingLoopA),
    range = usePlayerStore((s) => s.playbackRange);
  const a = usePlayerStore.getState();
  return (
    <>
      <label>
        {t('stage.source')}
        <select
          value={mode}
          onChange={(e) =>
            useAudioStore.getState().setAudioSourceMode(e.target.value as typeof mode)
          }
        >
          <option value="synth">{t('audio.synth')}</option>
          <option value="original" disabled={!bound && !embedded}>
            {t('audio.original')}
          </option>
          <option value="mix" disabled={!bound}>
            {t('audio.mix')}
          </option>
        </select>
      </label>
      {!bound && !embedded && <p>{t('stage.attach')}</p>}
      <label>
        {t('transport.click')}
        <input type="checkbox" checked={metro} onChange={a.toggleMetronome} />
      </label>
      <div className="stage-loop">
        <button aria-pressed={pending != null || !!range} onClick={a.markLoopPointA}>
          {t('stage.pointA')}
        </button>
        <button aria-pressed={!!range && pending === null} onClick={a.markLoopPointB}>
          {t('stage.pointB')}
        </button>
        <button onClick={a.clearLoopRange}>{t('transport.clear')}</button>
      </div>
      <h3>{t('stage.trainer')}</h3>
      {(['startBpm', 'targetBpm', 'stepBpm', 'repsPerLevel', 'restSeconds'] as const).map((key) => (
        <label key={key}>
          {t(`stage.${key}`)}
          <input
            type="number"
            disabled={trainer.enabled}
            key={trainer[key]}
            defaultValue={trainer[key]}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
            onBlur={(e) => {
              a.configureTrainer({ [key]: +e.target.value });
              e.target.value = String(usePlayerStore.getState().trainer[key]);
            }}
          />
        </label>
      ))}
      <button className="stage-ramp" onClick={trainer.enabled ? a.stopTrainer : a.startTrainer}>
        {t(trainer.enabled ? 'stage.stop' : 'stage.start')}
      </button>
    </>
  );
}
