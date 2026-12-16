import { isElectric } from '@/engines/songSound';
import { useAudioStore } from '@/stores/audioStore';
import { usePlayerStore } from '@/stores/playerStore';
import { useUiStore } from '@/stores/uiStore';
import { useTranslation } from '@/i18n/useTranslation';
import type { CabinetIrProfile } from '@/types/music';

const voices = [
  [27, 'studio-clean', 'Clean', '清音'],
  [26, 'warm-tube', 'Warm', '温暖'],
  [29, 'rock-cabinet', 'Crunch', '过载'],
  [30, 'lead', 'Lead', '主音'],
  [28, null, 'Muted', '闷音'],
] as const;

export function PracticeTone() {
  const { isZh } = useTranslation();
  const tracks = usePlayerStore((s) => s.score?.tracks);
  const index = usePlayerStore((s) => s.renderedTrackIndices[0]);
  const config = useAudioStore((s) => s.toneConfig);
  const mode = useAudioStore((s) => s.audioSourceMode);
  const bound = useAudioStore((s) => s.boundBackingTrack);
  const track = tracks?.find((t) => t.index === index && isElectric(t)) ?? tracks?.find(isElectric);
  const choose = useAudioStore((s) => s.selectTonePreset);
  const program = track && (config.guitarPrograms?.[track.index] ?? track.instrumentProgram);
  const current = track ? voices.find((v) => v[0] === program)?.[1] : config.presetId;
  return (
    <div className="w-full space-y-2 border-b border-[var(--border-subtle)] pb-3">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[var(--text-secondary)]">
          {isZh ? '合成音色' : 'Synth tone'}
          {track && ' · ' + track.name}
        </span>
        <button
          className="shrink-0 text-[var(--accent)]"
          onClick={() => useUiStore.getState().setInspectorTab('audio')}
        >
          {isZh ? '匹配本曲' : 'Match this song'} ↗
        </button>
      </div>
      <div
        className="grid grid-cols-4 gap-1 rounded-lg bg-[var(--bg-app)] p-1"
        data-testid="practice-tone"
      >
        {voices.map(
          ([, id, en, zh]) =>
            id && (
              <button
                key={id}
                className="min-h-9"
                aria-pressed={current === id}
                onClick={() => choose(id, track?.index)}
              >
                {isZh ? zh : en}
              </button>
            ),
        )}
      </div>
      {mode === 'original' && (
        <button
          onClick={() => useAudioStore.getState().setAudioSourceMode(bound ? 'mix' : 'synth')}
        >
          {isZh ? '试听合成音色' : 'Audition synth tone'}
        </button>
      )}
    </div>
  );
}

export function SongMatch({ attach }: { attach: () => void }) {
  const { isZh } = useTranslation();
  const tracks = usePlayerStore((s) => s.score?.tracks);
  const config = useAudioStore((s) => s.toneConfig);
  const update = useAudioStore((s) => s.updateToneConfig);
  const reference = useAudioStore((s) => s.boundBackingTrack);
  const mode = useAudioStore((s) => s.audioSourceMode);
  const select = useAudioStore((s) => s.setAudioSourceMode);
  const offset = useAudioStore((s) => s.syncOffsetMs);
  const font = useAudioStore((s) => s.activeSoundFontId);
  return (
    <>
      <p className="text-[var(--text-secondary)]">
        {isZh
          ? '循环播放一段，交替试听原音与合成。每轨吉他可单独选音色，效果作用于合成立体声。调整自动保存到本曲。'
          : 'Loop a phrase and compare the reference with Synth. Choose each guitar separately. Effects shape the stereo synth mix. Changes save with this song.'}
      </p>
      {reference ? (
        <>
          <div className="grid grid-cols-3 gap-1">
            {(['original', 'synth', 'mix'] as const).map((source, i) => (
              <button
                key={source}
                onClick={() => select(source)}
                aria-pressed={mode === source}
                className="rounded border border-[var(--border-subtle)] py-2 aria-pressed:text-[var(--accent)]"
              >
                {(isZh ? ['原音', '合成', '混合'] : ['Original', 'Synth', 'Mix'])[i]}
              </button>
            ))}
          </div>
          {reference.source === 'demo' && font !== 'musescore-hq' && (
            <button
              className="text-[var(--accent)]"
              onClick={() => void useAudioStore.getState().selectSoundFont('musescore-hq')}
            >
              {isZh
                ? '载入示范原音使用的 Studio HQ（38 MB）'
                : 'Load the demo’s Studio HQ bank · 38 MB'}
            </button>
          )}
          <label className="flex items-center justify-between">
            {isZh ? '原音偏移 (ms)' : 'Reference offset (ms)'}
            <input
              type="number"
              key={offset}
              defaultValue={offset}
              className="w-20 rounded bg-[var(--bg-surface)] p-1"
              onKeyDown={(e) => {
                if (e.key === 'Enter') e.currentTarget.blur();
              }}
              onBlur={(e) => useAudioStore.getState().setSyncOffsetMs(+e.target.value)}
            />
          </label>
        </>
      ) : (
        <button onClick={attach} className="text-[var(--accent)]">
          {isZh ? '添加有权使用的参考录音' : 'Attach a recording you have permission to use'}
        </button>
      )}
      {tracks?.map((t) => (
        <div key={t.index} className="space-y-1">
          <div className="flex items-center justify-between gap-1">
            <span className="truncate">{t.name}</span>
            {isElectric(t) && (
              <select
                className="max-w-28 bg-[var(--bg-surface)] p-1"
                aria-label={t.name + (isZh ? ' 吉他音色' : ' guitar voice')}
                value={config.guitarPrograms?.[t.index] ?? ''}
                onChange={(e) => {
                  const guitarPrograms = { ...config.guitarPrograms };
                  if (e.target.value) guitarPrograms[t.index] = +e.target.value;
                  else delete guitarPrograms[t.index];
                  update({ guitarPrograms });
                }}
              >
                <option value="">{isZh ? '按乐谱' : 'As scored'}</option>
                {voices.map(([key, , en, zh]) => (
                  <option key={key} value={key}>
                    {isZh ? zh : en}
                  </option>
                ))}
              </select>
            )}
            <span>{Math.round(t.volume * 100)}%</span>
          </div>
          <input
            className="w-full accent-[var(--accent)]"
            type="range"
            aria-label={t.name + (isZh ? ' 音量' : ' level')}
            min="0"
            max="2"
            step=".01"
            value={t.volume}
            onChange={(e) => usePlayerStore.getState().setTrackVolume(t.index, +e.target.value)}
          />
        </div>
      ))}
      <label className="flex items-center justify-between">
        {isZh ? '箱体' : 'Cabinet'}
        <select
          className="bg-[var(--bg-surface)] p-1"
          value={config.cabEnabled ? config.cabProfile : 'none'}
          onChange={(e) =>
            update({
              cabProfile: e.target.value as CabinetIrProfile,
              cabEnabled: e.target.value !== 'none',
            })
          }
        >
          {['none', '1x12-clean', '2x12-warm', '4x12-rock', 'acoustic-body'].map((v) => (
            <option value={v} key={v}>
              {v === 'none' ? (isZh ? '关闭' : 'Off') : v}
            </option>
          ))}
        </select>
      </label>
      {(['delayMix', 'delayMs'] as const).map((key, i) => (
        <label key={key} className="flex items-center justify-between gap-2">
          {(isZh ? ['延迟量', '延迟时间'] : ['Delay', 'Time'])[i]}
          <input
            type="range"
            className="min-w-0 flex-1 accent-[var(--accent)]"
            min={i ? 60 : 0}
            max={i ? 600 : 45}
            step={i ? 5 : 1}
            value={config[key] ?? (i ? 250 : 0)}
            onChange={(e) => update({ [key]: +e.target.value })}
          />
          <span>
            {config[key] ?? (i ? 250 : 0)}
            {i ? ' ms' : '%'}
          </span>
        </label>
      ))}
    </>
  );
}
