const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

export interface DetectedPitch {
  frequencyHz: number;
  clarity: number;
}

export interface PitchNoteInfo {
  noteName: string;
  octave: number;
  fullName: string;
  midi: number;
  cents: number;
  targetHz: number;
}

export interface TunerPreset {
  id: string;
  name: string;
  stringsLowToHigh: ReadonlyArray<{ label: string; midi: number }>;
}

export const TUNER_PRESETS: readonly TunerPreset[] = [
  {
    id: 'e-standard',
    name: 'E Standard',
    stringsLowToHigh: [
      { label: 'E2', midi: 40 },
      { label: 'A2', midi: 45 },
      { label: 'D3', midi: 50 },
      { label: 'G3', midi: 55 },
      { label: 'B3', midi: 59 },
      { label: 'E4', midi: 64 },
    ],
  },
  {
    id: 'drop-d',
    name: 'Drop D',
    stringsLowToHigh: [
      { label: 'D2', midi: 38 },
      { label: 'A2', midi: 45 },
      { label: 'D3', midi: 50 },
      { label: 'G3', midi: 55 },
      { label: 'B3', midi: 59 },
      { label: 'E4', midi: 64 },
    ],
  },
  {
    id: 'eb-standard',
    name: 'Eb Standard',
    stringsLowToHigh: [
      { label: 'D#2', midi: 39 },
      { label: 'G#2', midi: 44 },
      { label: 'C#3', midi: 49 },
      { label: 'F#3', midi: 54 },
      { label: 'A#3', midi: 58 },
      { label: 'D#4', midi: 63 },
    ],
  },
  {
    id: 'dadgad',
    name: 'DADGAD',
    stringsLowToHigh: [
      { label: 'D2', midi: 38 },
      { label: 'A2', midi: 45 },
      { label: 'D3', midi: 50 },
      { label: 'G3', midi: 55 },
      { label: 'A3', midi: 57 },
      { label: 'D4', midi: 62 },
    ],
  },
  {
    id: 'bass-4',
    name: '4-String Bass',
    stringsLowToHigh: [
      { label: 'E1', midi: 28 },
      { label: 'A1', midi: 33 },
      { label: 'D2', midi: 38 },
      { label: 'G2', midi: 43 },
    ],
  },
];

export function midiToFrequencyHz(midi: number, referencePitchHz = 440): number {
  return referencePitchHz * Math.pow(2, (midi - 69) / 12);
}

export function frequencyToNoteInfo(frequencyHz: number, referencePitchHz = 440): PitchNoteInfo {
  const exactMidi = 69 + 12 * Math.log2(frequencyHz / referencePitchHz);
  const nearestMidi = Math.round(exactMidi);
  const cents = Math.round((exactMidi - nearestMidi) * 100);
  const noteName = NOTE_NAMES[((nearestMidi % 12) + 12) % 12] ?? 'A';
  const octave = Math.floor(nearestMidi / 12) - 1;
  return {
    noteName,
    octave,
    fullName: `${noteName}${octave}`,
    midi: nearestMidi,
    cents,
    targetHz: midiToFrequencyHz(nearestMidi, referencePitchHz),
  };
}

/**
 * Real-time monophonic pitch detection using normalized square-difference (YIN-style CMNDF)
 * with parabolic interpolation for sub-sample frequency precision.
 */
export function detectPitchHz(
  samples: Float32Array,
  sampleRate: number,
  minRms = 0.012,
): DetectedPitch | null {
  const size = samples.length;
  if (size < 512 || sampleRate <= 0) return null;

  // Compute RMS energy gate
  let sumSq = 0;
  for (let i = 0; i < size; i += 1) {
    const v = samples[i] ?? 0;
    sumSq += v * v;
  }
  const rms = Math.sqrt(sumSq / size);
  if (rms < minRms) return null;

  // Guitar & Bass fundamental range: ~35 Hz (low C#1) to ~1350 Hz (high E6)
  const minLag = Math.max(8, Math.floor(sampleRate / 1350));
  const maxLag = Math.min(Math.floor(size / 2), Math.ceil(sampleRate / 35));
  if (maxLag <= minLag) return null;

  const halfSize = Math.floor(size / 2);
  const threshold = 0.18;
  const cmndf = new Float32Array(maxLag + 1);

  let runningSum = 0;
  cmndf[0] = 1;

  for (let lag = 1; lag <= maxLag; lag += 1) {
    let d = 0;
    for (let i = 0; i < halfSize; i += 1) {
      const delta = (samples[i] ?? 0) - (samples[i + lag] ?? 0);
      d += delta * delta;
    }
    runningSum += d;
    cmndf[lag] = runningSum > 0 ? (d * lag) / runningSum : 1;
    if (lag > minLag && cmndf[lag - 1]! < threshold && cmndf[lag]! >= cmndf[lag - 1]!) break;
  }

  // Find first local minimum below threshold (0.18) or global minimum if strong enough (< 0.28)
  let bestLag = -1;
  for (let lag = minLag; lag < maxLag; lag += 1) {
    const cur = cmndf[lag] ?? 1;
    if (cur < threshold) {
      while (lag + 1 < maxLag && (cmndf[lag + 1] ?? 1) < (cmndf[lag] ?? 1)) {
        lag += 1;
      }
      bestLag = lag;
      break;
    }
  }

  if (bestLag === -1) {
    let minVal = 1;
    for (let lag = minLag; lag <= maxLag; lag += 1) {
      const cur = cmndf[lag] ?? 1;
      if (cur < minVal) {
        minVal = cur;
        bestLag = lag;
      }
    }
    if (minVal > 0.28 || bestLag === -1) return null;
  }

  // Parabolic interpolation around bestLag
  const y0 = cmndf[Math.max(1, bestLag - 1)] ?? 1;
  const y1 = cmndf[bestLag] ?? 1;
  const y2 = cmndf[Math.min(maxLag, bestLag + 1)] ?? 1;
  const denom = 2 * (y0 - 2 * y1 + y2);
  const shift = Math.abs(denom) > 1e-6 ? (y0 - y2) / denom : 0;
  const refinedLag = bestLag + Math.max(-0.5, Math.min(0.5, shift));

  if (refinedLag <= 0) return null;
  return {
    frequencyHz: sampleRate / refinedLag,
    clarity: Math.max(0, Math.min(1, 1 - y1)),
  };
}
