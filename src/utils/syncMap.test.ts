import { describe, it, expect } from 'vitest';
import { syncMap, orderedPoints } from './syncMap';
describe('recording map', () => {
  it('retains legacy offsets and clamps pre-roll', () => {
    const map = syncMap([], [], 350);
    expect(map.toAudio(300)).toBe(650);
    expect(map.toScore(650)).toBe(300);
    expect(map.toScore(250)).toBe(0);
    expect(syncMap([], [], -350).toAudio(200)).toBe(0);
    expect(map.rateAt(100)).toBe(1);
  });
  it('sorts bars, ignores crossings and replaces duplicate pins', () => {
    expect(
      orderedPoints([
        { barIndex: 3, audioTimeMs: 900 },
        { barIndex: 1, audioTimeMs: 300 },
        { barIndex: 2, audioTimeMs: 150 },
        { barIndex: 1, audioTimeMs: 450 },
        { barIndex: 4, audioTimeMs: NaN },
      ]),
    ).toEqual([
      { barIndex: 1, audioTimeMs: 450 },
      { barIndex: 3, audioTimeMs: 900 },
    ]);
  });
  it('inverts each segment and uses only local tempo ratios', () => {
    const map = syncMap(
      [
        { barIndex: 2, audioTimeMs: 3100 },
        { barIndex: 0, audioTimeMs: 100 },
        { barIndex: 1, audioTimeMs: 1200 },
      ],
      [0, 1000, 3000],
      30,
    );
    expect(map.toAudio(500)).toBeCloseTo(680);
    expect(map.toAudio(2000)).toBeCloseTo(2180);
    expect(map.rateAt(0)).toBeCloseTo(1.1);
    expect(map.rateAt(1000)).toBeCloseTo(0.95);
    expect(map.rateAt(3000)).toBe(1);
    for (let i = 0; i < 4500; i += 10) expect(map.toScore(map.toAudio(i))).toBeCloseTo(i);
    expect(syncMap([{ barIndex: 1, audioTimeMs: 1250 }], [0, 1000]).toAudio(2000)).toBe(2250);
  });
});
