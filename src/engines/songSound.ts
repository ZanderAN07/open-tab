import type { GuitarToneConfig, TrackInfo } from '@/types/music';
import { getTonePreset, sanitizeToneConfig } from './guitarToneChain';

export interface SongSound {
  toneConfig: GuitarToneConfig;
  backingVolume: number;
  mixBalance: number;
}

const key = (id: string) => 'opentab.songSound.v1.' + id;
const fraction = (x: number, fallback: number) =>
  Number.isFinite(x) ? Math.max(0, Math.min(1, x)) : fallback;

export function restoreSound(id: string): SongSound {
  const defaults = {
    toneConfig: { ...getTonePreset('studio-clean').config },
    backingVolume: 1,
    mixBalance: 0.5,
  };
  try {
    const value = id && localStorage.getItem(key(id));
    if (!value) return defaults;
    const saved = JSON.parse(value) as SongSound;
    const preset = getTonePreset(saved.toneConfig.presetId);
    return {
      toneConfig: sanitizeToneConfig({
        ...preset.config,
        ...saved.toneConfig,
        presetId: preset.id,
      }),
      backingVolume: fraction(saved.backingVolume, 1),
      mixBalance: fraction(saved.mixBalance, 0.5),
    };
  } catch {
    return defaults;
  }
}

export function rememberSound(id: string, { toneConfig, backingVolume, mixBalance }: SongSound) {
  if (!id) return;
  try {
    localStorage.setItem(key(id), JSON.stringify({ toneConfig, backingVolume, mixBalance }));
  } catch {
    /* Private browsing may disable storage. Keep the live controls usable. */
  }
}

// Use the louder 400 ms blocks to exclude count-ins and gaps. This is an
// initial fader setting, not a mastering pass. Never boost the media element.
export function referenceLevel(buffer: AudioBuffer) {
  const block = Math.round(buffer.sampleRate * 0.4);
  const energy: number[] = [];
  for (let i = 0; i < buffer.length; i += block) {
    const end = Math.min(buffer.length, i + block);
    let sum = 0;
    for (let c = 0; c < buffer.numberOfChannels; c++) {
      const x = buffer.getChannelData(c);
      for (let j = i; j < end; j++) sum += x[j]! ** 2;
    }
    energy.push(Math.sqrt(sum / ((end - i) * buffer.numberOfChannels)));
  }
  energy.sort((a, b) => a - b);
  const level = energy[Math.floor(energy.length * 0.8)] || 0;
  return Math.round(100 * Math.min(1, 0.15 / Math.max(0.01, level))) / 100;
}

export async function initialBackingVolume(data: ArrayBuffer, durationMs: number) {
  // Bound decode memory. Long references still stream through the media element.
  if (durationMs <= 0 || durationMs > 600000 || data.byteLength > 32 * 1024 * 1024) return 0.75;
  try {
    const audio = await new OfflineAudioContext(2, 1, 16000).decodeAudioData(data.slice(0));
    return referenceLevel(audio);
  } catch {
    return 0.75;
  }
}

export function isElectric(track: TrackInfo) {
  return !track.isPercussion && track.instrumentProgram >= 26 && track.instrumentProgram <= 30;
}

// Authored CC7 and dynamics are proxies for energy, not measured LUFS.
// Average simultaneous voices per bar so a long piece isn't penalized.
export function scoreTrimDb(
  tracks: readonly {
    volume: number;
    program: number;
    drums: boolean;
    bars: number;
    energy: number;
  }[],
) {
  let power = 0;
  for (const t of tracks) {
    if (!t.energy || !t.bars) continue;
    const role = t.drums
      ? 1.15
      : t.program >= 32 && t.program <= 39
        ? 1.08
        : t.program >= 24 && t.program <= 31
          ? 1
          : 0.85;
    const density = Math.min(2, Math.sqrt(t.energy / (t.bars * 5)));
    power += role * (t.volume / 15) ** 2 * density;
  }
  return power > 0 ? Math.max(-6, Math.min(4, 5 * Math.log10(1.55 / power))) : 0;
}

export function analyzeScoreTrim(score: import('@coderline/alphatab').model.Score) {
  return scoreTrimDb(
    score.tracks.map((track) => {
      const info = track.playbackInfo;
      let energy = 0;
      if (!info.isMute)
        for (const staff of track.staves)
          for (const bar of staff.bars)
            for (const voice of bar.voices)
              for (const beat of voice.beats) {
                if (beat.isRest) continue;
                for (const n of beat.notes)
                  if (!n.isTieDestination) energy += ((n.dynamics + 2) / 7) ** 2;
              }
      return {
        volume: info.volume,
        program: info.program,
        drums: info.primaryChannel === 9 || !!track.staves[0]?.isPercussion,
        bars: score.masterBars.length,
        energy,
      };
    }),
  );
}
