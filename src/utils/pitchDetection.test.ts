import { describe, expect, it } from 'vitest';
import { detectPitchHz, frequencyToNoteInfo } from '@/utils/pitchDetection';

function generateSine(freqHz: number, sampleRate: number, length: number, amplitude = 0.5): Float32Array {
  const buf = new Float32Array(length);
  for (let i = 0; i < length; i += 1) {
    buf[i] = amplitude * Math.sin((2 * Math.PI * freqHz * i) / sampleRate);
  }
  return buf;
}

describe('pitchDetection DSP', () => {
  it('detects standard guitar string fundamentals within 1 Hz accuracy', () => {
    const sr = 44100;
    const cases = [
      { freq: 82.41, expected: 'E2' },
      { freq: 110.0, expected: 'A2' },
      { freq: 329.63, expected: 'E4' },
      { freq: 440.0, expected: 'A4' },
    ];

    for (const c of cases) {
      const samples = generateSine(c.freq, sr, 4096);
      const detected = detectPitchHz(samples, sr);
      expect(detected).not.toBeNull();
      expect(Math.abs((detected?.frequencyHz ?? 0) - c.freq)).toBeLessThan(1.0);
      const info = frequencyToNoteInfo(detected!.frequencyHz, 440);
      expect(info.fullName).toBe(c.expected);
      expect(Math.abs(info.cents)).toBeLessThanOrEqual(5);
    }
  });

  it('returns null for silence below the RMS noise gate', () => {
    const silence = new Float32Array(4096);
    expect(detectPitchHz(silence, 44100)).toBeNull();
  });
});
