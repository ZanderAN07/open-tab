import type { TimelineNoteEvent } from '@/types/music';
import type { AnalysisFrame } from './guitarDsp';

export type LiveMode = 'score' | 'wait';
export type Strictness = 'relaxed' | 'standard' | 'pro';
export type Grade = 'perfect' | 'early' | 'late' | 'miss';
export interface ScoringOptions {
  mode: LiveMode;
  strictness: Strictness;
  inputLatencyMs: number;
  gateDb: number;
}
const windows = { relaxed: [60, 120, 55], standard: [40, 85, 40], pro: [25, 55, 25] } as const;
export interface Target {
  ms: number;
  end: number;
  tick: number;
  bar: number;
  notes: TimelineNoteEvent[];
  pitches: number[];
  bend: boolean;
}
export interface Judgment {
  grade: Grade;
  bar: number;
  offset: number | null;
  pitch: boolean;
  points: number;
}
export function groupTargets(notes: readonly TimelineNoteEvent[], transpose = 0) {
  const targets: Target[] = [];
  for (const note of notes) {
    if (note.dead || note.tieFrom != null || note.midiNote <= 0) continue;
    let group = targets.at(-1);
    if (!group || note.startMs - group.ms > 25 || group.bar !== note.barIndex + 1) {
      group = {
        ms: note.startMs,
        end: note.endMs,
        tick: note.startTick,
        bar: note.barIndex + 1,
        notes: [],
        pitches: [],
        bend: false,
      };
      targets.push(group);
    }
    group.notes.push(note);
    const pitch = note.midiNote + transpose + note.bendSemitones;
    if (!group.pitches.includes(pitch)) group.pitches.push(pitch);
    if (note.bendSemitones) {
      group.bend = true;
      group.end = note.endMs;
    }
  }
  return targets;
}

export function summarize(results: readonly Judgment[]) {
  let points = 0,
    combo = 0,
    maxCombo = 0,
    early = 0,
    late = 0,
    perfect = 0,
    pitch = 0,
    offset = 0,
    timed = 0;
  const bars: Record<number, { errors: number; total: number }> = {};
  for (const j of results) {
    points += j.points;
    if (j.pitch) pitch++;
    if (j.offset !== null) {
      offset += j.offset;
      timed++;
    }
    if (j.grade === 'perfect') perfect++;
    if (j.grade === 'early') early++;
    if (j.grade === 'late') late++;
    combo = j.points ? combo + 1 : 0;
    maxCombo = Math.max(combo, maxCombo);
    const bar = (bars[j.bar] ??= { errors: 0, total: 0 });
    bar.total++;
    bar.errors += 100 - j.points;
  }
  const hardest = Object.entries(bars)
    .filter(([, b]) => b.errors)
    .sort(([, a], [, b]) => b.errors / b.total - a.errors / a.total || b.errors - a.errors)
    .slice(0, 3)
    .map(([n]) => +n);
  const count = results.length;
  return {
    count,
    accuracy: count ? Math.round(points / count) : 0,
    combo,
    maxCombo,
    early,
    late,
    perfect,
    miss: count - perfect - early - late,
    pitch: count ? Math.round((100 * pitch) / count) : 0,
    average: timed ? Math.round(offset / timed) : null,
    bars,
    hardest,
  };
}
export type Summary = ReturnType<typeof summarize>;

export class PerformanceScorer {
  readonly targets: Target[];
  readonly options: ScoringOptions;
  results: Judgment[] = [];
  private index = 0;
  private used = -Infinity;
  private attack: number | null = null;
  private matchedSince: number | null = null;
  private delta: number | null = null;
  private pitched = false;
  waiting = false;
  private pausedAt = 0;
  constructor(targets: Target[], options: ScoringOptions) {
    this.targets = targets;
    this.options = options;
  }
  get target() {
    return this.targets[this.index];
  }
  private clearAttack() {
    this.matchedSince = this.delta = this.attack = null;
    this.pitched = false;
  }
  seek(ms: number, timeMs: number) {
    const index = this.targets.findIndex((t) => t.ms >= ms - 1);
    this.index = index < 0 ? this.targets.length : index;
    this.clearAttack();
    this.waiting = false;
    this.used = timeMs;
  }
  stop() {
    this.waiting = false;
    this.index = this.targets.length;
    this.clearAttack();
  }
  private record(grade: Grade) {
    const j = {
      grade,
      bar: this.target!.bar,
      points: grade === 'perfect' ? 100 : grade === 'miss' ? 0 : 75,
      offset: this.delta,
      pitch: this.pitched,
    };
    this.results.push(j);
    if (this.attack !== null) this.used = this.attack;
    this.waiting = false;
    this.index++;
    this.clearAttack();
  }
  finish(endMs: number) {
    while (this.target && this.target.ms < endMs) this.record('miss');
    this.stop();
  }
  // scoreMs is the transport position at frame.timeMs, in unscaled score milliseconds.
  step(frame: AnalysisFrame, scoreMs: number, speed: number) {
    const { mode, strictness, inputLatencyMs, gateDb } = this.options;
    const [perfect, good, cents] = windows[strictness];
    const wait = mode === 'wait';
    const scale = Math.min(speed, 1);
    const corrected = scoreMs - inputLatencyMs * speed;
    while (this.target) {
      const t = this.target;
      const chord = t.pitches.length > 1;
      const deadline = t.bend ? t.end : t.ms + (good * speed) / scale;
      const analysisGrace = chord ? 110 : 65;
      const onset = frame.onsetMs;
      if (wait && !this.waiting && scoreMs >= t.ms) {
        this.waiting = true;
        this.pausedAt = frame.timeMs - (scoreMs - t.ms) / speed;
      }
      const offset =
        onset === null
          ? Infinity
          : this.waiting
            ? onset - inputLatencyMs - this.pausedAt
            : (corrected - t.ms) / speed - (frame.timeMs - onset);
      if (
        onset !== null &&
        onset > this.used &&
        onset !== this.attack &&
        offset * scale >= -good &&
        (wait || offset * scale <= good) &&
        frame.timeMs - onset < analysisGrace + 30
      ) {
        this.clearAttack();
        this.attack = onset;
        this.delta = offset;
      }
      if (!wait && corrected > deadline + speed * (this.attack !== null ? analysisGrace : 8)) {
        this.record('miss');
        continue;
      }
      if (this.attack === null || this.attack !== onset) return;
      const valid =
        frame.rms >= 10 ** (gateDb / 20) &&
        (chord
          ? frame.chord === t.pitches.join(',')
          : frame.midiFloat !== null &&
            frame.clarity >= 0.82 &&
            Math.abs(frame.midiFloat - t.pitches[0]!) * 100 <= cents);
      if (!valid) {
        this.matchedSince = null;
        return;
      }
      this.matchedSince ??= frame.timeMs;
      if (frame.timeMs - this.matchedSince < (wait ? 45 : 8)) return;
      this.pitched = true;
      const d = this.delta!;
      this.record(
        Math.abs(d) * scale > good
          ? 'miss'
          : Math.abs(d) * scale <= perfect
            ? 'perfect'
            : d < 0
              ? 'early'
              : 'late',
      );
      return;
    }
  }
}
