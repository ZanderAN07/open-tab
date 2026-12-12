import type { MeasureInfo, PlaybackRange } from '@/types/music';

export const MIN_PLAYBACK_SPEED = 0.25;
export const MAX_PLAYBACK_SPEED = 2.0;
export const MIN_ZOOM = 0.5;
export const MAX_ZOOM = 2.0;

const NOTE_NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'] as const;

const KNOWN_TUNINGS: ReadonlyArray<{ label: string; midiHighToLow: readonly number[] }> = [
  { label: 'E Standard', midiHighToLow: [64, 59, 55, 50, 45, 40] },
  { label: 'Drop D', midiHighToLow: [64, 59, 55, 50, 45, 38] },
  { label: 'Eb Standard', midiHighToLow: [63, 58, 54, 49, 44, 39] },
  { label: 'D Standard', midiHighToLow: [62, 57, 53, 48, 43, 38] },
  { label: 'Drop C', midiHighToLow: [62, 57, 53, 48, 43, 36] },
  { label: 'DADGAD', midiHighToLow: [62, 57, 55, 50, 45, 38] },
  { label: 'Open G', midiHighToLow: [62, 59, 55, 50, 43, 38] },
  { label: 'Open D', midiHighToLow: [62, 57, 54, 50, 45, 38] },
  { label: '4-String Bass (E Standard)', midiHighToLow: [43, 38, 33, 28] },
  { label: '4-String Bass (Drop D)', midiHighToLow: [43, 38, 33, 26] },
  { label: '5-String Bass (B Standard)', midiHighToLow: [43, 38, 33, 28, 23] },
];

export function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

export function clampSpeed(speed: number): number {
  return Math.round(clamp(speed, MIN_PLAYBACK_SPEED, MAX_PLAYBACK_SPEED) * 100) / 100;
}

export function clampZoom(zoom: number): number {
  return Math.round(clamp(zoom, MIN_ZOOM, MAX_ZOOM) * 100) / 100;
}

export function speedToBpm(baseTempo: number, speed: number): number {
  const safeTempo = baseTempo > 0 ? baseTempo : 120;
  return Math.max(1, Math.round(safeTempo * clampSpeed(speed)));
}

export function bpmToSpeed(targetBpm: number, baseTempo: number): number {
  const safeTempo = baseTempo > 0 ? baseTempo : 120;
  if (!Number.isFinite(targetBpm) || targetBpm <= 0) return 1.0;
  return clampSpeed(targetBpm / safeTempo);
}

export function formatTimeMs(ms: number): string {
  if (!Number.isFinite(ms) || ms < 0) return '0:00';
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

export function midiToNoteName(midi: number): string {
  if (!Number.isFinite(midi) || midi < 0) return '?';
  const note = NOTE_NAMES[((Math.round(midi) % 12) + 12) % 12] ?? '?';
  return note;
}

export function formatTuningLabel(tuningMidiHighToLow: readonly number[], isPercussion = false): string {
  if (isPercussion) return 'Percussion';
  if (tuningMidiHighToLow.length === 0) return 'Standard';

  for (const preset of KNOWN_TUNINGS) {
    if (
      preset.midiHighToLow.length === tuningMidiHighToLow.length &&
      preset.midiHighToLow.every((val, i) => val === tuningMidiHighToLow[i])
    ) {
      return preset.label;
    }
  }

  // Display from lowest string to highest string (standard guitarist convention, e.g. E A D G B E)
  const lowToHigh = [...tuningMidiHighToLow].reverse().map(midiToNoteName);
  return lowToHigh.join(' ');
}

export function findMeasureIndexForTick(measures: readonly MeasureInfo[], tick: number): number {
  if (measures.length === 0) return 0;
  for (let i = 0; i < measures.length; i += 1) {
    const m = measures[i];
    if (m && tick >= m.startTick && tick < m.endTick) {
      return m.index;
    }
  }
  const last = measures[measures.length - 1];
  return last && tick >= last.startTick ? last.index : 0;
}

export function measuresToPlaybackRange(
  measures: readonly MeasureInfo[],
  startMeasureNumber: number,
  endMeasureNumber: number,
): PlaybackRange | null {
  if (measures.length === 0) return null;
  const clampedStart = clamp(Math.round(startMeasureNumber), 1, measures.length);
  const clampedEnd = clamp(Math.round(endMeasureNumber), clampedStart, measures.length);
  const startMeasure = measures[clampedStart - 1];
  const endMeasure = measures[clampedEnd - 1];
  if (!startMeasure || !endMeasure) return null;
  if (endMeasure.endTick <= startMeasure.startTick) return null;
  return {
    startTick: startMeasure.startTick,
    endTick: endMeasure.endTick,
  };
}

export function rangeToMeasureNumbers(
  measures: readonly MeasureInfo[],
  range: PlaybackRange | null,
): { startBar: number; endBar: number } | null {
  if (!range || measures.length === 0) return null;
  const startIdx = findMeasureIndexForTick(measures, range.startTick);
  const endIdx = findMeasureIndexForTick(measures, Math.max(range.startTick, range.endTick - 1));
  return {
    startBar: startIdx + 1,
    endBar: Math.max(startIdx + 1, endIdx + 1),
  };
}
