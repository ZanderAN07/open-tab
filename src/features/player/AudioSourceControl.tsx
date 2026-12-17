import { StudioTools, TapSync } from './AudioTools';
import { isElectric } from '@/engines/songSound';
import { SongMatch } from './SongTone';
import { usePlayerStore } from '@/stores/playerStore';
import {
  AlertCircle,
  AudioWaveform,
  Check,
  ChevronDown,
  ChevronUp,
  Disc3,
  HardDrive,
  Loader2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { Slider } from '@/components/ui/Slider';
import { TONE_PRESETS } from '@/engines/guitarToneChain';
import { VIBRATO_PRESETS, getVibratoPreset } from '@/engines/vibratoPresets';
import { useTranslation } from '@/i18n/useTranslation';
import { useAudioStore } from '@/stores/audioStore';
import { useLibraryStore } from '@/stores/libraryStore';
import { useUiStore } from '@/stores/uiStore';
import type { AudioSourceMode } from '@/types/music';
import {
  AUDIO_ACCEPT_STRING,
  MAX_SYNC_OFFSET_MS,
  MIN_SYNC_OFFSET_MS,
  SOUNDFONT_ACCEPT_STRING,
  formatBytesCompact,
} from '@/utils/audioValidation';
import { cn } from '@/utils/cn';
import { formatTimeMs } from '@/utils/musicMath';

export function AudioSourceControl({ inline = false }: { inline?: boolean }) {
  const { t, isZh } = useTranslation();
  const [open, setOpen] = useState(false);
  const [toneFineTuneOpen, setToneFineTuneOpen] = useState(inline);
  const activeTrack = usePlayerStore(
    (s) =>
      s.score?.tracks.find((t) => t.index === s.renderedTrackIndices[0] && isElectric(t)) ??
      s.score?.tracks.find(isElectric),
  );
  const popoverRef = useRef<HTMLDivElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const sfInputRef = useRef<HTMLInputElement>(null);

  const activeTabId = useLibraryStore((s) => s.activeTabId);
  const activeTabTitle = useLibraryStore(
    (s) => s.tabs.find((t) => t.id === s.activeTabId)?.title ?? 'Current Song',
  );
  const pushToast = useUiStore((s) => s.pushToast);

  const soundFonts = useAudioStore((s) => s.soundFonts);
  const activeSoundFontId = useAudioStore((s) => s.activeSoundFontId);
  const isSwitchingSoundFont = useAudioStore((s) => s.isSwitchingSoundFont);
  const soundFontDownloadPercent = useAudioStore((s) => s.soundFontDownloadPercent);
  const soundFontError = useAudioStore((s) => s.soundFontError);

  const vibratoPreset = useAudioStore((s) => s.vibratoPreset);
  const toneConfig = useAudioStore((s) => s.toneConfig);
  const setVibratoPreset = useAudioStore((s) => s.setVibratoPreset);
  const selectTonePreset = useAudioStore((s) => s.selectTonePreset);
  const updateToneConfig = useAudioStore((s) => s.updateToneConfig);

  const audioSourceMode = useAudioStore((s) => s.audioSourceMode);
  const hasEmbeddedBackingTrack = useAudioStore((s) => s.hasEmbeddedBackingTrack);
  const boundBackingTrack = useAudioStore((s) => s.boundBackingTrack);
  const syncOffsetMs = useAudioStore((s) => s.syncOffsetMs);
  const backingVolume = useAudioStore((s) => s.backingVolume);
  const mixBalance = useAudioStore((s) => s.mixBalance);
  const isLoadingBackingTrack = useAudioStore((s) => s.isLoadingBackingTrack);
  const backingTrackError = useAudioStore((s) => s.backingTrackError);

  const selectSoundFont = useAudioStore((s) => s.selectSoundFont);
  const importCustomSoundFont = useAudioStore((s) => s.importCustomSoundFont);
  const deleteCustomSoundFont = useAudioStore((s) => s.deleteCustomSoundFont);
  const setAudioSourceMode = useAudioStore((s) => s.setAudioSourceMode);
  const bindLocalBackingTrack = useAudioStore((s) => s.bindLocalBackingTrack);
  const removeBoundBackingTrack = useAudioStore((s) => s.removeBoundBackingTrack);
  const setSyncOffsetMs = useAudioStore((s) => s.setSyncOffsetMs);
  const nudgeSyncOffsetMs = useAudioStore((s) => s.nudgeSyncOffsetMs);
  const setMixBalance = useAudioStore((s) => s.setMixBalance);
  const loadOriginalAudioDemo = useAudioStore((s) => s.loadOriginalAudioDemo);
  const clearErrors = useAudioStore((s) => s.clearErrors);

  const hasOriginalAudio = Boolean(boundBackingTrack || hasEmbeddedBackingTrack);

  // Close popover on outside click or Escape
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const handleSelectSoundFont = async (id: string) => {
    const profile = soundFonts.find((s) => s.id === id);
    const ok = await selectSoundFont(id);
    if (ok && profile) {
      pushToast({
        title: `Loaded ${profile.shortName}`,
        description:
          id === 'musescore-hq' ? 'Cached locally for instant playback next time.' : undefined,
        variant: 'success',
      });
    }
  };

  const handleImportSf = async (file: File) => {
    const res = await importCustomSoundFont(file);
    if (res.ok) {
      pushToast({
        title: `Loaded custom SoundFont "${res.name}"`,
        description: 'Saved locally in IndexedDB.',
        variant: 'success',
      });
    }
  };

  const handleBindAudio = async (file: File) => {
    if (!activeTabId) return;
    const res = await bindLocalBackingTrack(activeTabId, file);
    if (res.ok) {
      pushToast({
        title: `Bound original audio "${res.fileName}"`,
        description: 'Switched to Original Audio mode · persisted locally.',
        variant: 'success',
      });
    }
  };

  const handleLoadDemo = async () => {
    const res = await loadOriginalAudioDemo();
    if (res.ok) {
      pushToast({
        title: 'Loaded Original Audio Demo',
        description: 'Toggle Synth / Original / Mix in the toolbar to compare live.',
        variant: 'success',
      });
      setOpen(false);
    }
  };

  const modeOptions: Array<{ id: AudioSourceMode; label: string; disabled: boolean }> = [
    { id: 'synth', label: t('audio.synth'), disabled: false },
    { id: 'original', label: t('audio.original'), disabled: !hasOriginalAudio },
    { id: 'mix', label: t('audio.mix'), disabled: !boundBackingTrack },
  ];

  const activeError = soundFontError || backingTrackError;

  return (
    <div ref={popoverRef} className="relative flex items-center gap-1.5">
      <input
        ref={audioInputRef}
        type="file"
        accept={AUDIO_ACCEPT_STRING}
        data-testid="backing-audio-upload-input"
        aria-label="Attach original audio backing track"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) {
            void handleBindAudio(f);
            e.target.value = '';
          }
        }}
      />
      <input
        ref={sfInputRef}
        type="file"
        accept={SOUNDFONT_ACCEPT_STRING}
        data-testid="player-soundfont-upload-input"
        aria-label="Import custom SoundFont file"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) {
            void handleImportSf(f);
            e.target.value = '';
          }
        }}
      />

      {/* Inline Songsterr-style Synth / Original / Mix segmented toggle when Original Audio is available */}
      {hasOriginalAudio && (
        <div
          role="group"
          aria-label="Audio source mode"
          data-testid={inline ? 'panel-source' : 'audio-source-switcher'}
          className="flex items-center rounded-md bg-[var(--bg-app)] p-0.5"
        >
          {modeOptions.map((opt) => (
            <button
              key={opt.id}
              type="button"
              disabled={opt.disabled}
              onClick={() => setAudioSourceMode(opt.id)}
              data-testid={`${inline ? 'panel-' : ''}audio-mode-${opt.id}`}
              className={cn(
                'rounded px-2 py-0.5 text-[10.5px] font-medium transition-colors cursor-pointer disabled:cursor-not-allowed disabled:opacity-40',
                audioSourceMode === opt.id
                  ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-2xs'
                  : 'text-[var(--text-muted)] hover:text-[var(--text-secondary)]',
              )}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}

      {/* Compact Audio & Tone Studio Trigger */}
      <button
        type="button"
        hidden={inline}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        data-testid="audio-studio-trigger"
        title="Audio Engine: SoundFont tone & Original Audio sync"
        className={cn(
          'inline-flex h-6 items-center gap-1.5 rounded-md border px-2 text-[10.5px] font-medium transition-colors cursor-pointer',
          open || audioSourceMode !== 'synth' || activeSoundFontId === 'musescore-hq'
            ? 'border-[var(--border-strong)] bg-[var(--bg-elevated)] text-[var(--text-primary)]'
            : 'border-transparent bg-transparent text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)]',
        )}
      >
        {isSwitchingSoundFont || isLoadingBackingTrack ? (
          <Loader2 className="h-3 w-3 animate-spin text-[var(--accent)]" />
        ) : audioSourceMode !== 'synth' ? (
          <Disc3 className="h-3 w-3 text-[var(--accent)]" />
        ) : (
          <AudioWaveform className="h-3 w-3 text-[var(--accent)]" />
        )}
        <span
          className={cn(
            'max-w-[96px] truncate whitespace-nowrap',
            hasOriginalAudio ? 'hidden 2xl:inline' : 'hidden lg:inline',
          )}
        >
          {isSwitchingSoundFont
            ? `Bank ${soundFontDownloadPercent}%`
            : isZh
              ? '音频工作室'
              : 'Audio Studio'}
        </span>
      </button>

      {/* Progressive-Disclosure Studio Audio Popover */}
      {(open || inline) && (
        <div
          role="dialog"
          aria-label="Audio Engine & Original Audio Sync"
          data-testid="audio-studio-popover"
          className="fixed inset-x-3 top-24 z-50 max-h-[calc(100dvh-288px)] overflow-y-auto rounded-lg border border-[var(--border-strong)] bg-[var(--bg-surface)] p-3.5 shadow-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-8 sm:max-h-[calc(100dvh-180px)] sm:w-[364px]"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
            <div className="flex items-center gap-1.5">
              <SlidersHorizontal className="h-3.5 w-3.5 text-[var(--accent)]" />
              <span className="text-xs font-semibold text-[var(--text-primary)]">
                {t('audio.title')}
              </span>
            </div>
            <button
              type="button"
              onClick={() => (inline ? useUiStore.getState().setMixerOpen(false) : setOpen(false))}
              aria-label="Close audio settings"
              className="rounded p-0.5 text-[var(--text-muted)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <StudioTools />
          {boundBackingTrack && (
            <label className="my-3 flex items-center justify-between">
              {isZh ? '伴奏音量' : 'Backing volume'}
              <input
                type="range"
                min="0"
                max="1"
                step=".01"
                value={backingVolume}
                onChange={(e) => useAudioStore.getState().setBackingVolume(+e.target.value)}
              />
            </label>
          )}
          {activeError && (
            <div
              data-testid="audio-control-error"
              className="mt-2.5 flex items-start gap-2 rounded-md border border-[var(--danger)]/35 bg-[var(--danger-soft)] p-2 text-[11px] text-[var(--danger)]"
            >
              <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span className="flex-1">{activeError}</span>
              <button
                type="button"
                onClick={clearErrors}
                aria-label="Dismiss audio error"
                className="opacity-70 hover:opacity-100 cursor-pointer"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
          )}

          {/* SECTION 1: SOUNDBANK PRESETS & CUSTOM SF2/SF3 */}
          <div className="mt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('audio.soundbank')}
              </span>
              <button
                type="button"
                onClick={() => sfInputRef.current?.click()}
                data-testid="popover-import-soundfont-btn"
                className="inline-flex items-center gap-1 text-[10.5px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
              >
                <Upload className="h-3 w-3" /> {t('audio.importSf')}
              </button>
            </div>

            <div className="space-y-1">
              {soundFonts.map((sf) => {
                const selected = sf.id === activeSoundFontId;
                return (
                  <div
                    key={sf.id}
                    className={cn(
                      'flex items-center justify-between gap-2 rounded-md border px-2.5 py-2 transition-colors',
                      selected
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-app)] hover:border-[var(--border-strong)]',
                    )}
                  >
                    <button
                      type="button"
                      disabled={isSwitchingSoundFont}
                      onClick={() => void handleSelectSoundFont(sf.id)}
                      data-testid={`soundfont-option-${sf.id}`}
                      className="flex min-w-0 flex-1 items-start gap-2 text-left cursor-pointer disabled:opacity-60"
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-3.5 w-3.5 shrink-0 items-center justify-center rounded-full border',
                          selected
                            ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                            : 'border-[var(--border-strong)]',
                        )}
                      >
                        {selected && <Check className="h-2.5 w-2.5" />}
                      </span>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <span className="truncate text-[11.5px] font-medium text-[var(--text-primary)]">
                            {sf.shortName}
                          </span>
                          <span className="font-mono text-[9.5px] text-[var(--text-muted)]">
                            {formatBytesCompact(sf.sizeBytes)}
                          </span>
                          {sf.cached && sf.id !== 'practice' && (
                            <span
                              title="Cached locally in IndexedDB"
                              className="inline-flex items-center gap-0.5 rounded bg-[var(--bg-elevated)] px-1 py-0.5 font-mono text-[9px] text-[var(--text-secondary)]"
                            >
                              <HardDrive className="h-2.5 w-2.5" /> {t('audio.cached')}
                            </span>
                          )}
                        </div>
                        <p className="truncate text-[10px] text-[var(--text-muted)]">
                          {sf.description}
                        </p>
                      </div>
                    </button>

                    {sf.source === 'custom' && (
                      <button
                        type="button"
                        onClick={() => void deleteCustomSoundFont(sf.id)}
                        aria-label={`Remove ${sf.name}`}
                        className="shrink-0 rounded p-1 text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {isSwitchingSoundFont && (
              <div className="space-y-1 pt-0.5" data-testid="soundfont-loading-bar">
                <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                  <span>Loading soundbank into synth…</span>
                  <span>{soundFontDownloadPercent}%</span>
                </div>
                <div className="h-1 w-full overflow-hidden rounded-full bg-[var(--border-subtle)]">
                  <div
                    style={{ width: `${soundFontDownloadPercent}%` }}
                    className="h-full bg-[var(--accent)] transition-[width] duration-150"
                  />
                </div>
              </div>
            )}
          </div>

          {/* SECTION 1.5: GUITAR VIBRATO & AMP/CAB TONE CHAIN */}
          <div className="mt-3.5 space-y-3 border-t border-[var(--border-subtle)] pt-3">
            {/* Realistic Guitar Vibrato Presets */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t('audio.vibrato')}
                </span>
                <span className="font-mono text-[10px] text-[var(--text-muted)]">
                  {getVibratoPreset(vibratoPreset).label}
                </span>
              </div>
              <div className="grid grid-cols-4 gap-1" role="group" aria-label="Vibrato style">
                {VIBRATO_PRESETS.map((vp) => (
                  <button
                    key={vp.id}
                    type="button"
                    onClick={() => {
                      setVibratoPreset(vp.id);
                      pushToast({
                        title: `Vibrato set to ${vp.label}`,
                        variant: 'info',
                      });
                    }}
                    data-testid={`vibrato-preset-${vp.id}`}
                    aria-pressed={vibratoPreset === vp.id}
                    title={vp.description}
                    className={cn(
                      'rounded border py-1 text-[10.5px] font-medium transition-colors cursor-pointer',
                      vibratoPreset === vp.id
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    {vp.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Real Web Audio Amp & Cabinet IR Tone Chain */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  {t('audio.toneChain')}
                </span>
                <button
                  type="button"
                  onClick={() => setToneFineTuneOpen((v) => !v)}
                  data-testid="tone-finetune-toggle"
                  className="inline-flex items-center gap-0.5 text-[10.5px] font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <span>{isZh ? '匹配本曲' : 'Match this song'}</span>
                  {toneFineTuneOpen ? (
                    <ChevronUp className="h-3 w-3" />
                  ) : (
                    <ChevronDown className="h-3 w-3" />
                  )}
                </button>
              </div>

              <div className="flex flex-wrap gap-1" role="group" aria-label="Guitar tone preset">
                {TONE_PRESETS.map((tp) => (
                  <button
                    key={tp.id}
                    type="button"
                    onClick={() => selectTonePreset(tp.id, activeTrack?.index)}
                    data-testid={`tone-preset-${tp.id}`}
                    aria-pressed={toneConfig.presetId === tp.id}
                    title={tp.description}
                    className={cn(
                      'rounded border px-2 py-1 text-[10.5px] font-medium transition-colors cursor-pointer',
                      toneConfig.presetId === tp.id
                        ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                        : 'border-[var(--border-subtle)] bg-[var(--bg-app)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]',
                    )}
                  >
                    {tp.shortLabel}
                  </button>
                ))}
              </div>

              {toneFineTuneOpen && (
                <div
                  data-testid="tone-finetune-panel"
                  className="space-y-2 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] p-2.5 text-[10.5px]"
                >
                  <SongMatch attach={() => audioInputRef.current?.click()} />
                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-[var(--text-secondary)]">
                        {isZh ? '电子管增益' : 'Tube Drive'}
                      </span>
                      <span className="tabular-nums text-[var(--text-primary)]">
                        {toneConfig.drive}%
                      </span>
                    </div>
                    <Slider
                      value={toneConfig.drive}
                      min={0}
                      max={100}
                      step={2}
                      ariaLabel={isZh ? '电子管增益' : 'Tube drive'}
                      onValueChange={(v) => updateToneConfig({ drive: v })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    {(
                      [
                        { key: 'bassDb', label: isZh ? '低频' : 'Bass' },
                        { key: 'midDb', label: isZh ? '中频' : 'Mid' },
                        { key: 'trebleDb', label: isZh ? '高频' : 'Treble' },
                        { key: 'presenceDb', label: t('audio.presence') },
                      ] as const
                    ).map(({ key, label }) => (
                      <div key={key} className="space-y-1">
                        <div className="flex justify-between font-mono text-[9.5px]">
                          <span className="text-[var(--text-muted)]">{label}</span>
                          <span className="tabular-nums text-[var(--text-secondary)]">
                            {(toneConfig[key] ?? 0) > 0
                              ? `+${toneConfig[key]}`
                              : (toneConfig[key] ?? 0)}
                          </span>
                        </div>
                        <Slider
                          value={toneConfig[key] ?? 0}
                          min={-6}
                          max={6}
                          step={0.5}
                          ariaLabel={`${label} EQ dB`}
                          onValueChange={(v) => updateToneConfig({ [key]: v })}
                        />
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-[var(--text-secondary)]">
                        {isZh ? '录音室混响' : 'Studio Room Reverb'}
                      </span>
                      <span className="tabular-nums text-[var(--text-primary)]">
                        {toneConfig.reverbMix}%
                      </span>
                    </div>
                    <Slider
                      value={toneConfig.reverbMix}
                      min={0}
                      max={100}
                      step={2}
                      ariaLabel={isZh ? '录音室混响' : 'Studio room reverb'}
                      onValueChange={(v) => updateToneConfig({ reverbMix: v })}
                    />
                  </div>

                  <label className="flex items-center justify-between pt-0.5 cursor-pointer">
                    <span className="text-[var(--text-secondary)]">
                      {isZh ? '箱体脉冲响应' : 'Speaker Cabinet IR'} (
                      {toneConfig.cabProfile === 'none' ? 'Off' : toneConfig.cabProfile})
                    </span>
                    <input
                      type="checkbox"
                      checked={toneConfig.cabEnabled}
                      onChange={(e) =>
                        updateToneConfig({
                          cabEnabled: e.target.checked,
                          cabProfile:
                            e.target.checked && toneConfig.cabProfile === 'none'
                              ? '1x12-clean'
                              : toneConfig.cabProfile,
                        })
                      }
                      className="h-3.5 w-3.5 accent-[var(--accent)]"
                    />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* SECTION 2: ORIGINAL AUDIO (BACKING TRACK) & SYNC CALIBRATION */}
          <div className="mt-4 space-y-2.5 border-t border-[var(--border-subtle)] pt-3">
            <div className="flex items-center justify-between">
              <span className="text-[10.5px] font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                {t('audio.backingTrack')}
              </span>
              {hasEmbeddedBackingTrack && !boundBackingTrack && (
                <span className="rounded bg-[var(--accent-soft)] px-1.5 py-0.5 font-mono text-[9.5px] text-[var(--accent)]">
                  GP Embedded Audio
                </span>
              )}
            </div>

            {boundBackingTrack ? (
              <div className="space-y-2.5 rounded-md border border-[var(--border-subtle)] bg-[var(--bg-app)] p-2.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p
                      className="truncate text-[11.5px] font-medium text-[var(--text-primary)]"
                      data-testid="bound-audio-filename"
                    >
                      {boundBackingTrack.fileName}
                    </p>
                    <p className="font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                      {boundBackingTrack.durationMs > 0
                        ? formatTimeMs(boundBackingTrack.durationMs)
                        : 'Audio ready'}{' '}
                      · {formatBytesCompact(boundBackingTrack.fileSize)} ·{' '}
                      {isZh ? '保持音高' : 'Pitch-preserved'}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => audioInputRef.current?.click()}
                      title="Replace audio file"
                      className="rounded px-1.5 py-0.5 text-[10px] text-[var(--text-secondary)] hover:bg-[var(--bg-elevated)] hover:text-[var(--text-primary)] cursor-pointer"
                    >
                      {isZh ? '更换' : 'Replace'}
                    </button>
                    <button
                      type="button"
                      onClick={() => activeTabId && void removeBoundBackingTrack(activeTabId)}
                      data-testid="remove-bound-audio-btn"
                      aria-label="Remove bound original audio"
                      className="rounded p-1 text-[var(--text-muted)] hover:text-[var(--danger)] cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>

                {/* Source Mode Toggle inside Popover (for mobile & quick access) */}
                <div className="grid grid-cols-3 gap-1">
                  {modeOptions.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      disabled={opt.disabled}
                      onClick={() => setAudioSourceMode(opt.id)}
                      className={cn(
                        'rounded border py-1 text-[10.5px] font-medium transition-colors cursor-pointer disabled:opacity-40',
                        audioSourceMode === opt.id
                          ? 'border-[var(--accent-border)] bg-[var(--accent-soft)] text-[var(--accent)]'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]',
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {/* Mix Balance Slider (when in Mix mode) */}
                {audioSourceMode === 'mix' && (
                  <div className="space-y-1 pt-0.5">
                    <div className="flex justify-between font-mono text-[10px] text-[var(--text-muted)] tabular-nums">
                      <span>Synth {Math.round(Math.cos((mixBalance * Math.PI) / 2) * 100)}%</span>
                      <span className="text-[var(--text-secondary)]">
                        {isZh ? '混音比例' : 'Mix Balance'}
                      </span>
                      <span>
                        Original {Math.round(Math.sin((mixBalance * Math.PI) / 2) * 100)}%
                      </span>
                    </div>
                    <Slider
                      value={mixBalance}
                      min={0}
                      max={1}
                      step={0.05}
                      ariaLabel="Synth to Original audio mix balance"
                      onValueChange={setMixBalance}
                    />
                  </div>
                )}

                <TapSync key={activeTabId} />
                {/* Precision Sync Offset Calibration */}
                <div className="space-y-1.5 border-t border-[var(--border-subtle)] pt-2">
                  <div className="flex items-center justify-between text-[10.5px]">
                    <span className="text-[var(--text-secondary)]">{t('audio.syncOffset')}</span>
                    <span
                      className="font-mono font-medium text-[var(--text-primary)] tabular-nums"
                      data-testid="sync-offset-readout"
                    >
                      {syncOffsetMs > 0 ? `+${syncOffsetMs}` : syncOffsetMs} ms
                    </span>
                  </div>
                  <Slider
                    value={syncOffsetMs}
                    min={MIN_SYNC_OFFSET_MS}
                    max={MAX_SYNC_OFFSET_MS}
                    step={10}
                    ariaLabel="Backing track sync offset in milliseconds"
                    onValueChange={(v) => setSyncOffsetMs(v)}
                  />
                  <div className="flex items-center justify-between gap-1">
                    {[-50, -10, -1, 0, 1, 10, 50].map((delta) => (
                      <button
                        key={delta}
                        type="button"
                        onClick={() =>
                          delta === 0 ? setSyncOffsetMs(0) : nudgeSyncOffsetMs(delta)
                        }
                        data-testid={
                          delta === 0 ? 'sync-offset-reset' : `sync-offset-nudge-${delta}`
                        }
                        className="flex-1 rounded border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-0.5 font-mono text-[10px] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
                      >
                        {delta === 0 ? '0 ms' : delta > 0 ? `+${delta}` : `${delta}`}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
                  Attach a local MP3, WAV, M4A, OGG, or FLAC track to sync{' '}
                  <span className="text-[var(--text-secondary)]">{activeTabTitle}</span> with the
                  original recording. Stored privately in your browser.
                </p>
                <div className="flex items-center gap-1.5">
                  <Button
                    variant="default"
                    size="sm"
                    className="flex-1"
                    disabled={!activeTabId || isLoadingBackingTrack}
                    onClick={() => audioInputRef.current?.click()}
                    data-testid="attach-local-audio-btn"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {isZh ? '绑定音频' : 'Attach Audio File'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={isLoadingBackingTrack}
                    onClick={() => void handleLoadDemo()}
                    data-testid="load-original-audio-demo-btn"
                    title="Open CC0 demo score with a pre-synced studio backing track"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[var(--accent)]" />
                    {t('audio.tryDemo')}
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
