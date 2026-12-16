import type { TimelineNoteEvent, VibratoPresetId, VibratoSettingsConfig } from '@/types/music';

export interface VibratoPresetInfo {
  id: VibratoPresetId;
  label: string;
  description: string;
  settings: VibratoSettingsConfig;
}

/**
 * Calibrated guitar vibrato presets replacing alphaTab's aggressive organ-like defaults
 * (default noteSlightAmplitude 0.5, noteWideAmplitude 1.0, beatSlightAmplitude 2.0).
 *
 * At 120 BPM (960 ticks/beat = 1920 ticks/sec):
 * - 420 ticks wavelength ≈ 4.6 Hz (natural guitarist hand vibrato)
 * - 320 ticks wavelength ≈ 6.0 Hz (expressive wide vibrato)
 * - 0.20–0.38 semitones ≈ 20–38 cents (authentic guitar pitch bend phrasing)
 */
export const VIBRATO_PRESETS: ReadonlyArray<VibratoPresetInfo> = [
  {
    id: 'off',
    label: 'Off',
    description: 'Disable pitch vibrato modulation completely',
    settings: {
      noteSlightAmplitude: 0,
      noteSlightLength: 420,
      noteWideAmplitude: 0,
      noteWideLength: 320,
      beatSlightAmplitude: 0,
      beatSlightLength: 440,
      beatWideAmplitude: 0,
      beatWideLength: 360,
    },
  },
  {
    id: 'subtle',
    label: 'Subtle',
    description: 'Gentle acoustic & jazz shimmer (~12–24 cents, ~4.2 Hz)',
    settings: {
      noteSlightAmplitude: 0.12,
      noteSlightLength: 460,
      noteWideAmplitude: 0.24,
      noteWideLength: 360,
      beatSlightAmplitude: 0.18,
      beatSlightLength: 480,
      beatWideAmplitude: 0.34,
      beatWideLength: 400,
    },
  },
  {
    id: 'natural',
    label: 'Natural',
    description: 'Calibrated guitarist hand vibrato (~20–38 cents, ~4.6–5.5 Hz)',
    settings: {
      noteSlightAmplitude: 0.2,
      noteSlightLength: 420,
      noteWideAmplitude: 0.38,
      noteWideLength: 320,
      beatSlightAmplitude: 0.28,
      beatSlightLength: 440,
      beatWideAmplitude: 0.52,
      beatWideLength: 360,
    },
  },
  {
    id: 'expressive',
    label: 'Expressive',
    description: 'Pronounced blues & rock lead vibrato (~30–55 cents, ~5.0–6.5 Hz)',
    settings: {
      noteSlightAmplitude: 0.3,
      noteSlightLength: 380,
      noteWideAmplitude: 0.55,
      noteWideLength: 290,
      beatSlightAmplitude: 0.4,
      beatSlightLength: 400,
      beatWideAmplitude: 0.72,
      beatWideLength: 320,
    },
  },
];

export function getVibratoPreset(presetId: VibratoPresetId): VibratoPresetInfo {
  return VIBRATO_PRESETS.find((p) => p.id === presetId) ?? VIBRATO_PRESETS[2]!;
}

export function applyVibratoPresetToSettings(
  target: VibratoSettingsConfig,
  presetId: VibratoPresetId,
): void {
  const { settings } = getVibratoPreset(presetId);
  // alphaTab passes amplitudes into getPitchWheel in quarter tones.
  // Preset values shared with Stage are expressed in semitones.
  target.noteSlightAmplitude = settings.noteSlightAmplitude * 2;
  target.noteSlightLength = settings.noteSlightLength;
  target.noteWideAmplitude = settings.noteWideAmplitude * 2;
  target.noteWideLength = settings.noteWideLength;
  target.beatSlightAmplitude = settings.beatSlightAmplitude * 2;
  target.beatSlightLength = settings.beatSlightLength;
  target.beatWideAmplitude = settings.beatWideAmplitude * 2;
  target.beatWideLength = settings.beatWideLength;
}

const unit = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => v * v * (3 - 2 * v);

export function evaluateNoteVibrato(n: TimelineNoteEvent, tick: number, s: VibratoSettingsConfig) {
  if (n.noteVibrato) {
    const wide = n.noteVibrato === 2;
    const elapsed = tick - n.vibratoStart;
    const end = n.tieTo === null ? n.endTick : n.soundingEnd;
    return (
      (wide ? s.noteWideAmplitude : s.noteSlightAmplitude) *
      Math.sin((2 * Math.PI * elapsed) / (wide ? s.noteWideLength : s.noteSlightLength)) *
      ease(unit(elapsed / 85)) *
      ease(unit((end - tick) / 65))
    );
  }
  return 0;
}
