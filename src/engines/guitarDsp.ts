import { detectPitchHz, midiToFrequencyHz } from '@/utils/pitchDetection';

export interface AnalysisFrame {
  timeMs: number;
  onsetMs: number | null;
  frequencyHz: number;
  midiFloat: number | null;
  clarity: number;
  rms: number;
  peak: number;
  chord: string | null;
}

// Squared sinusoid amplitude, normalized for the Hann window's coherent gain.
function energy(x: Float32Array, rate: number, midi: number) {
  const a = 2 * Math.cos((2 * Math.PI * midiToFrequencyHz(midi)) / rate);
  let p = 0,
    q = 0;
  for (let i = 0; i < x.length; i++) {
    const v = x[i]! + a * p - q;
    q = p;
    p = v;
  }
  return (Math.max(0, p * p + q * q - a * p * q) * 16) / (x.length * x.length);
}

export function verifyExpectedChord(
  samples: Float32Array,
  rate: number,
  expectedMidiNotes: readonly number[],
) {
  const notes = [...new Set(expectedMidiNotes)];
  if (notes.length < 2 || samples.length < rate * 0.065) return false;
  let power = 0;
  const x = new Float32Array(samples.length);
  for (let i = 0; i < x.length; i++) {
    const s = samples[i]!;
    power += s * s;
    x[i] = s * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / (x.length - 1)));
  }
  power /= x.length;
  if (!(power > 1e-8)) return false;
  const wanted = new Set(notes);
  const bins = new Map<number, number>();
  function probe(m: number) {
    const cached = bins.get(m);
    if (cached !== undefined) return cached;
    const result = energy(x, rate, m);
    bins.set(m, result);
    return result;
  }
  let explained = 0;
  for (const m of notes) {
    const fundamental = probe(m);
    const harmonic = wanted.has(m + 12) ? 0 : probe(m + 12);
    if (fundamental < power * 0.055) return false;
    // Reject a neighboring semitone even when the bass window is too short
    // to resolve the two peaks by an absolute power threshold alone.
    for (const d of [-2, -1, 1, 2]) {
      if (!wanted.has(m + d) && probe(m + d) > fundamental * 1.025) return false;
    }
    explained += fundamental + Math.min(harmonic, fundamental) * 0.35;
  }
  if (explained < 1.15 * power) return false;
  const classes = new Set(notes.map((m) => m % 12));
  for (let m = Math.min(...notes) - 5; m <= Math.max(...notes) + 5; m++) {
    if (classes.has(m % 12) || notes.some((n) => Math.abs(m - n) <= 2)) continue;
    if (probe(m) > power * 0.32 && probe(m) > probe(m - 1) && probe(m) > probe(m + 1)) return false;
  }
  return true;
}

// A fast attack and slower decay on first-difference energy (HFC) separates
// new picks from a sustained periodic signal. No onset alone earns points.
export class PickDetector {
  private last = -Infinity;
  private high = 0;
  private level = 0;
  private previous = 0;
  process(block: Float32Array, timeMs: number, gate: number) {
    let power = 0,
      flux = 0,
      peak = 0;
    for (const v of block) {
      power += v * v;
      flux += (v - this.previous) ** 2;
      this.previous = v;
      peak = Math.max(peak, Math.abs(v));
    }
    const rms = Math.sqrt(power / block.length);
    const high = Math.sqrt(flux / block.length);
    const onset =
      rms >= gate &&
      timeMs - this.last >= 58 &&
      (rms > this.level * 2.1 || (high > this.high * 2.35 && rms > this.level * 0.78));
    this.high = Math.max(high, this.high * 0.89);
    this.level = Math.max(rms, this.level * 0.89);
    if (onset) this.last = timeMs;
    return { rms, peak, onset };
  }
}

export class GuitarAnalyzer {
  private detector = new PickDetector();
  private history = new Float32Array(6144);
  private onset: number | null = null;
  private since = 0;
  private chord: string | null = null;
  private counter = 0;
  gateDb = -52;
  expected: number[] = [];
  analyze(block: Float32Array, rate: number, timeMs: number): AnalysisFrame {
    const gate = 10 ** (this.gateDb / 20);
    const { rms, peak, onset } = this.detector.process(
      block,
      timeMs - (block.length * 1000) / rate,
      gate,
    );
    if (onset) {
      this.onset = timeMs - (block.length * 1000) / rate;
      this.since = 0;
      this.chord = null;
    }
    const x = this.history;
    x.copyWithin(0, block.length);
    x.set(block, x.length - block.length);
    this.since = Math.min(x.length, this.since + block.length);
    const open = rms >= gate;
    // Two periods at 35 Hz. Never borrow pre-attack samples to grade a new note.
    const size = Math.min(this.since, Math.ceil(rate * 0.06));
    const pitch =
      open && size >= rate * 0.022
        ? detectPitchHz(x.subarray(x.length - size), rate, gate * 0.5)
        : null;
    if (!open || this.expected.join(',') !== this.chord) this.chord = null;
    if (open && this.expected.length > 1 && ++this.counter % 3 === 0) {
      this.chord = verifyExpectedChord(
        x.subarray(x.length - Math.min(this.since, Math.ceil(rate * 0.135))),
        rate,
        this.expected,
      )
        ? this.expected.join(',')
        : null;
    }
    return {
      timeMs,
      onsetMs: this.onset,
      rms,
      peak,
      clarity: pitch?.clarity ?? 0,
      frequencyHz: pitch?.frequencyHz ?? 0,
      midiFloat: pitch ? 69 + 12 * Math.log2(pitch.frequencyHz / 440) : null,
      chord: this.chord,
    };
  }
}
