import { describe, it, expect } from 'vitest';
import {
  groupTargets,
  PerformanceScorer,
  summarize,
  type ScoringOptions,
} from './performanceScorer';
import { GuitarAnalyzer } from './guitarDsp';
import type { TimelineNoteEvent } from '@/types/music';
import { midiToFrequencyHz } from '@/utils/pitchDetection';
function note(ms: number, midi = 45, bar = 1, bend = 0) {
  return {
    midiNote: midi,
    startMs: ms,
    endMs: ms + 350,
    barIndex: bar - 1,
    startTick: ms * 2,
    bendSemitones: bend,
  } as TimelineNoteEvent;
}
const defaults: ScoringOptions = {
  inputLatencyMs: 0,
  mode: 'score',
  gateDb: -52,
  strictness: 'standard',
};
function scorer(notes = [note(500)], options: Partial<ScoringOptions> = {}) {
  return new PerformanceScorer(groupTargets(notes), { ...defaults, ...options });
}
// Use the actual worklet DSP on PCM, including the silence between picks.
function pluck(
  s: PerformanceScorer,
  at: number,
  notes = [45],
  duration = 220,
  speed = 1,
  freeze = false,
) {
  const analyzer = new GuitarAnalyzer();
  analyzer.expected = s.target?.pitches ?? [];
  const rate = 16000,
    block = 80;
  for (let i = 0; i < duration / 5; i++) {
    const x = Float32Array.from({ length: block }, (_, j) =>
      notes.reduce(
        (a, n) =>
          a + 0.16 * Math.sin(((i * block + j) * 2 * Math.PI * midiToFrequencyHz(n)) / rate),
        0,
      ),
    );
    const frame = analyzer.analyze(x, rate, at + 5 * (i + 1));
    s.step(frame, freeze ? 500 : frame.timeMs * speed, speed);
  }
}
describe('Live score', () => {
  it('groups strums, ignores muted notes and tied continuations', () => {
    const n = note(0);
    const groups = groupTargets([
      n,
      note(24, 52),
      note(26, 55),
      { ...n, dead: true },
      { ...n, tieFrom: 5 },
    ]);
    expect(groups.map((g) => g.pitches)).toEqual([[45, 52], [55]]);
  });
  for (const [delta, grade] of [
    [0, 'perfect'],
    [-40, 'perfect'],
    [40, 'perfect'],
    [-85, 'early'],
    [61, 'late'],
    [86, 'miss'],
    [-95, 'miss'],
  ] as const) {
    it('grades ' + delta + ' ms as ' + grade, () => {
      const s = scorer();
      pluck(s, 500 + delta);
      expect(s.results[0]?.grade).toBe(grade);
    });
  }
  it('compensates input delay before speed scaling and respects strictness', () => {
    const s = scorer(undefined, { inputLatencyMs: 110 });
    pluck(s, 1110, [45], 180, 0.5);
    expect(s.results[0]?.offset).toBe(0);
    const slow = scorer();
    pluck(slow, 1140, [45], 180, 0.5);
    expect(slow.results[0]?.grade).toBe('late');
    const pro = scorer(undefined, { strictness: 'pro' });
    pluck(pro, 560);
    expect(pro.results[0]?.points).toBe(0);
  });
  it('checks pitch, clarity, chords and bend arrival, never volume alone', () => {
    for (const values of [[], [46], [45.5]]) {
      const s = scorer();
      pluck(s, 500, values);
      expect(s.results[0]?.points).toBe(0);
    }
    for (const values of [[40, 47], [40], [41, 48]]) {
      const s = scorer([note(500, 40), note(500, 47)]);
      pluck(s, 500, values);
      expect(s.results[0]?.points).toBe(values[1] === 47 ? 100 : 0);
    }
    const bend = scorer([note(500, 45, 1, 2)]);
    pluck(bend, 500, [45], 500);
    expect(bend.results[0]?.points).toBe(0);
    const rise = scorer([note(500, 45, 1, 2)]);
    const analyzer = new GuitarAnalyzer();
    let phase = 0;
    for (let i = 0; i < 60; i++) {
      const frame = analyzer.analyze(
        Float32Array.from(
          { length: 80 },
          () =>
            0.2 *
            Math.sin(
              (phase += (2 * Math.PI * midiToFrequencyHz(45 + Math.min(2, i / 15))) / 16000),
            ),
        ),
        16000,
        505 + i * 5,
      );
      rise.step(frame, frame.timeMs, 1);
    }
    expect(rise.results[0]?.points).toBe(100);
  });
  it('counts held notes once and summarizes actual errors by bar', () => {
    const s = scorer([note(500), note(900, 45, 2), note(1400, 45, 3), note(2000, 45, 4)]);
    pluck(s, 500, [45], 650);
    pluck(s, 1450);
    pluck(s, 1950);
    expect(summarize(s.results)).toMatchObject({
      accuracy: 63,
      maxCombo: 2,
      combo: 2,
      early: 1,
      late: 1,
      perfect: 1,
      miss: 1,
      hardest: [2, 3, 4],
      average: 0,
    });
  });
  it('Wait accepts the complete power chord, never just its root', () => {
    const s = scorer([note(500, 40), note(500, 47)], { mode: 'wait' });
    pluck(s, 500, [40], 170, 1, true);
    expect(s.waiting).toBe(true);
    pluck(s, 720, [40, 47], 200, 1, true);
    expect(s.waiting).toBe(false);
    expect(s.results).toHaveLength(1);
  });
  it('Wait requires a stable match, releases late with no points and cancels on seek/stop', () => {
    const s = scorer([note(500), note(900)], { mode: 'wait' });
    pluck(s, 500, [], 150, 1);
    expect(s.waiting).toBe(true);
    pluck(s, 650, [46], 170, 1, true);
    expect(s.waiting).toBe(true);
    pluck(s, 820, [45], 60, 1, true);
    expect(s.waiting).toBe(true);
    pluck(s, 910, [45], 100, 1, true);
    expect(s.waiting).toBe(false);
    expect(s.results[0]?.points).toBe(0);
    pluck(s, 1050, []);
    expect(s.waiting).toBe(true);
    s.seek(490, 1300);
    expect(s.waiting).toBe(false);
    expect(s.target?.ms).toBe(500);
    s.stop();
    expect(s.target).toBeUndefined();
  });
});
