import { describe, expect, it } from 'vitest';
import type { MeasureInfo } from '@/types/music';
import {
  bpmToSpeed,
  clampSpeed,
  findMeasureIndexForTick,
  formatTimeMs,
  formatTuningLabel,
  measuresToPlaybackRange,
  rangeToMeasureNumbers,
  speedToBpm,
} from '@/utils/musicMath';

const SAMPLE_MEASURES: MeasureInfo[] = [
  { index: 0, number: 1, startTick: 0, endTick: 3840, timeSignatureNumerator: 4, timeSignatureDenominator: 4 },
  { index: 1, number: 2, startTick: 3840, endTick: 7680, timeSignatureNumerator: 4, timeSignatureDenominator: 4 },
  { index: 2, number: 3, startTick: 7680, endTick: 11520, timeSignatureNumerator: 4, timeSignatureDenominator: 4 },
  { index: 3, number: 4, startTick: 11520, endTick: 15360, timeSignatureNumerator: 4, timeSignatureDenominator: 4 },
];

describe('musicMath utilities', () => {
  it('clamps playback speed strictly to 25%–200%', () => {
    expect(clampSpeed(0.1)).toBe(0.25);
    expect(clampSpeed(0.75)).toBe(0.75);
    expect(clampSpeed(3.0)).toBe(2.0);
    expect(clampSpeed(Number.NaN)).toBe(0.25);
  });

  it('converts between speed ratio and BPM accurately', () => {
    expect(speedToBpm(120, 0.5)).toBe(60);
    expect(speedToBpm(124, 1.25)).toBe(155);
    expect(bpmToSpeed(62, 124)).toBe(0.5);
    expect(bpmToSpeed(400, 120)).toBe(2.0);
  });

  it('formats milliseconds into m:ss timecodes', () => {
    expect(formatTimeMs(0)).toBe('0:00');
    expect(formatTimeMs(9500)).toBe('0:09');
    expect(formatTimeMs(125_000)).toBe('2:05');
    expect(formatTimeMs(-500)).toBe('0:00');
  });

  it('formats standard, alternate, custom, and percussion tunings', () => {
    expect(formatTuningLabel([64, 59, 55, 50, 45, 40])).toBe('E Standard');
    expect(formatTuningLabel([64, 59, 55, 50, 45, 38])).toBe('Drop D');
    expect(formatTuningLabel([64, 59, 55, 50, 45, 36])).toBe('C A D G B E');
    expect(formatTuningLabel([], true)).toBe('Percussion');
  });

  it('maps ticks and measure numbers to playback ranges accurately', () => {
    expect(findMeasureIndexForTick(SAMPLE_MEASURES, 0)).toBe(0);
    expect(findMeasureIndexForTick(SAMPLE_MEASURES, 4000)).toBe(1);
    expect(findMeasureIndexForTick(SAMPLE_MEASURES, 15360)).toBe(3);

    const range = measuresToPlaybackRange(SAMPLE_MEASURES, 2, 3);
    expect(range).toEqual({ startTick: 3840, endTick: 11520 });
    expect(rangeToMeasureNumbers(SAMPLE_MEASURES, range)).toEqual({ startBar: 2, endBar: 3 });
  });
});
