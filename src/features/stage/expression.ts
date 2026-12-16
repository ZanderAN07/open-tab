import type { PitchCurve, TimelineNoteEvent, VibratoSettingsConfig } from '@/types/music';
import type { UserPreferences } from '@/types/settings';

export function pitchAt(points: PitchCurve, fraction: number) {
  const pos = fraction * 60;
  let last = points[0];
  if (!last) return 0;
  if (pos < last.offset) return last.value;
  for (let i = 1; i < points.length; i++) {
    const next = points[i]!;
    if (pos < next.offset)
      return (
        last.value + ((next.value - last.value) * (pos - last.offset)) / (next.offset - last.offset)
      );
    last = next;
  }
  return last.value;
}
const clamp = (t: number) => Math.min(1, Math.max(0, t));
const phase = (n: TimelineNoteEvent, tick: number) =>
  clamp((tick - n.startTick) / Math.max(1, n.endTick - n.startTick));
export function slideFret(n: TimelineNoteEvent, tick: number) {
  const t = phase(n, tick);
  return (
    n.fret +
    (n.slideFrom - n.fret) * (1 - clamp(t * 4)) +
    (n.slideTo - n.fret) * clamp((t - 0.55) / 0.45)
  );
}
export function expression(
  n: TimelineNoteEvent,
  tick: number,
  p: UserPreferences,
  v: VibratoSettingsConfig,
) {
  const t = phase(n, tick);
  const bend = pitchAt(n.bend, t);
  const displacement = Math.min(bend, 6) * 0.21 + Math.max(0, bend - 6) * 0.15;
  let dy = displacement * p.stageBend + pitchAt(n.whammy, t) * 0.08;
  if (n.vibrato && p.stageVibrato && !p.stageReduced) {
    const kind = n.beatVibrato
      ? n.wide
        ? 'beatWide'
        : 'beatSlight'
      : n.wide
        ? 'noteWide'
        : 'noteSlight';
    const angle = (2 * Math.PI * (tick - n.startTick)) / v[`${kind}Length`];
    dy += Math.sin(angle) * v[`${kind}Amplitude`] * Math.min(1, t * 8, (1 - t) * 10);
  }
  return dy * p.stageIntensity;
}
