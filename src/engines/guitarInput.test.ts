import { describe, it, expect } from 'vitest';
import { GuitarAnalyzer, PickDetector, verifyExpectedChord } from './guitarDsp';
import { detectPitchHz, midiToFrequencyHz } from '@/utils/pitchDetection';
function signal(notes: number[], rate = 48000, harmonics = 1, seconds = 0.15) {
  return Float32Array.from({ length: Math.floor(rate * seconds) }, (_, i) =>
    notes.reduce((sum, n) => {
      const phase = (i * 2 * Math.PI * midiToFrequencyHz(n)) / rate;
      for (let k = 1; k <= harmonics; k++) sum += (0.18 * Math.sin(k * phase)) / k;
      return sum;
    }, 0),
  );
}
describe('live DSP', () => {
  for (const rate of [16000, 44100, 48000]) {
    it('resolves bass to high E with sine and guitar partials at ' + rate, () => {
      for (const n of [28, 40, 45, 64, 76, 88])
        for (const h of [1, 4]) {
          const pitch = detectPitchHz(signal([n], rate, h, 0.06), rate)!;
          expect(
            Math.abs(1200 * Math.log2(pitch.frequencyHz / midiToFrequencyHz(n))),
            String(n),
          ).toBeLessThan(10);
        }
    });
  }
  it('separates four picked eighth notes, ignoring sustained cycles', () => {
    const x = signal([40], 48000, 4, 1);
    const d = new PickDetector();
    const times: number[] = [];
    for (let i = 0; i < x.length; i++) x[i] *= Math.exp(-(i % 12000) / 4200);
    for (let i = 0; i < x.length; i += 256)
      if (d.process(x.subarray(i, i + 256), i / 48, 0.004).onset) times.push(i / 48);
    expect(times).toHaveLength(4);
    times.forEach((a, i) => expect(Math.abs(a - i * 250)).toBeLessThan(6));
  });
  it('does not invent pitch or attack on silence', () => {
    const analysis = new GuitarAnalyzer();
    expect(analysis.analyze(new Float32Array(256), 48000, 20)).toMatchObject({
      midiFloat: null,
      onsetMs: null,
      rms: 0,
      chord: null,
    });
  });
  for (const chord of [
    [40, 47],
    [57, 60, 64],
    [45, 52, 57, 60, 64],
  ]) {
    it('requires the expected fundamentals for ' + chord.join(','), () => {
      const test = (x: Float32Array) => verifyExpectedChord(x, 48000, chord);
      expect(test(signal(chord))).toBe(true);
      expect(test(signal(chord, 48000, 4))).toBe(true);
      for (const bad of [[], [40], [41, 48], [49, 52, 56], [45, 49, 52], [40, 46]])
        expect(test(signal(bad))).toBe(false);
      let seed = 3;
      expect(
        test(
          Float32Array.from(
            { length: 6100 },
            () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5,
          ),
        ),
      ).toBe(false);
    });
  }
});
