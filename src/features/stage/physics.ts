import type { PitchPoint, TimelineNoteEvent as Note, VibratoSettingsConfig } from '@/types/music';

const unit = (v: number) => Math.max(0, Math.min(1, v));
const ease = (v: number) => v * v * (3 - 2 * v);
const phase = (n: Note, tick: number) =>
  unit((tick - n.startTick) / Math.max(1, n.articulationEnd - n.startTick));

// alphaTab's envelopes use 60 subdivisions and quarter-tone pitch units.
function pitch(points: readonly PitchPoint[], offset: number, initial = 0) {
  let prev = points[0];
  if (!prev) return initial;
  if (offset < prev.offset) return prev.value;
  for (let i = 1; i < points.length; i++) {
    const p = points[i]!;
    if (offset < p.offset)
      return (
        prev.value + ((p.value - prev.value) * (offset - prev.offset)) / (p.offset - prev.offset)
      );
    prev = p;
  }
  return prev.value;
}
export function evaluateBendEnvelope(n: Note, tick: number) {
  return pitch(n.bendPoints, phase(n, tick) * 60, n.heldBend) / 2;
}
export function evaluateWhammy(n: Note, tick: number) {
  return pitch(n.whammyPoints, phase(n, tick) * 60) / 2;
}
export function evaluateVibrato(n: Note, tick: number, s: VibratoSettingsConfig) {
  const age = tick - n.startTick;
  if (age < 0 || tick >= n.endTick) return 0;
  let wave = 0;
  if (n.noteVibrato) {
    const wide = n.noteVibrato === 2;
    const elapsed = tick - n.vibratoStart;
    const end = n.tieTo === null ? n.endTick : n.soundingEnd;
    wave +=
      (wide ? s.noteWideAmplitude : s.noteSlightAmplitude) *
      Math.sin((2 * Math.PI * elapsed) / (wide ? s.noteWideLength : s.noteSlightLength)) *
      ease(unit(elapsed / 85)) *
      ease(unit((end - tick) / 65));
  }
  if (n.beatVibrato) {
    const wide = n.beatVibrato === 2;
    wave +=
      (wide ? s.beatWideAmplitude : s.beatSlightAmplitude) *
      Math.sin((2 * Math.PI * age) / (wide ? s.beatWideLength : s.beatSlightLength)) *
      ease(unit(age / 85)) *
      ease(unit((n.endTick - tick) / 65));
  }
  return wave * 0.61;
}
export function evaluateSlidePosition(n: Note, tick: number) {
  const u = phase(n, tick);
  // Match alphaTab's simple slide (three frets, quarter beat fraction)
  // and shift/legato (last half of the played duration) defaults.
  if (n.slideIn && u < 0.25)
    return Math.max(0, n.fret + (n.slideIn === 1 ? -3 : 3) * (1 - ease(u * 4)));
  if (n.slideTo !== null) return n.fret + (n.slideTo - n.fret) * ease(unit(2 * u - 1));
  if (n.slideOut === 3 || n.slideOut === 4)
    return Math.max(0, n.fret + (n.slideOut === 3 ? 3 : -3) * ease(unit(4 * u - 3)));
  return n.fret;
}
export function bendTravel(semitones: number) {
  const v = Math.abs(semitones);
  return (
    Math.sign(semitones) *
    (v <= 0.5
      ? v * 0.4
      : v <= 1
        ? 0.2 + (v - 0.5) * 0.5
        : v <= 3
          ? 0.45 + (v - 1) * 0.4
          : 1.25 + 0.6 * (1 - Math.exp(-0.7 * (v - 3))))
  );
}
// Taut segments with a rounded shoulder at the fingertip. Position is
// measured along the scale, so fret distance and not fret index sets slope.
export function calculateStringDisplacement(
  x: number,
  contact: number,
  bridge: number,
  travel: number,
) {
  if (x <= 0 || x >= bridge) return 0;
  const u = x < contact ? x / contact : (bridge - x) / (bridge - contact);
  return travel * (u < 0.88 ? u : 1 - (1 - u) ** 2 * (2 / 0.12 - (1 - u) / 0.12 ** 2));
}
export function calculateNoteEnvelope(n: Note, tick: number) {
  if (tick < n.startTick) return 0;
  const attack =
    n.tieFrom !== null || n.legatoFrom !== null ? 1 : 0.65 + 0.35 * unit((tick - n.startTick) / 45);
  if (tick < n.endTick) return attack;
  if (n.tieTo !== null || n.legatoTo !== null || n.slideTo !== null) return 0;
  return 1 - unit((tick - n.endTick) / (n.dead ? 15 : n.palmMute ? 38 : 125));
}
export function contactPulse(n: Note, tick: number) {
  const age = tick - n.startTick;
  if (n.tieFrom !== null) return 0;
  if (n.tremoloTicks) return Math.exp(-(age % n.tremoloTicks) / 44);
  const strength = n.tapping
    ? 1.5
    : n.legatoFrom !== null
      ? n.fret > n.legatoFrom
        ? 1
        : 0.55
      : n.dead
        ? 0.65
        : 0.32;
  return strength * Math.exp(-age / 68);
}
