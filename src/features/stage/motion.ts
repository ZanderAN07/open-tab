import { lowerBound } from '@/engines/timeline';
import type { TimelineNoteEvent, TrackNoteTimeline } from '@/types/music';

const onset = (n: TimelineNoteEvent) => n.startTick;
export const firstNote = (t: TrackNoteTimeline, tick: number) => lowerBound(t.notes, tick, onset);
export function updateWindow(
  w: { first: number; next: number; last: number },
  t: TrackNoteTimeline,
  tick: number,
  speed: number,
) {
  w.first = firstNote(t, tick - t.maxDuration - 240);
  w.next = firstNote(t, Math.floor(tick) + 1);
  w.last = firstNote(t, t.tickAt(t.timeAt(tick) + 1700 * speed));
}
export const glide = (from: number, to: number, dt: number) =>
  from + (to - from) * (1 - Math.exp(-dt / 220));
export function cameraTarget(
  t: TrackNoteTimeline,
  w: { first: number; next: number; last: number },
  tick: number,
  capo: number,
  span: number,
) {
  let total = 0,
    weight = 0,
    min = 24,
    max = 0;
  for (let i = w.first; i < w.last; i++) {
    const n = t.notes[i]!;
    if (n.endTick <= tick) continue;
    const fret = Math.min(24, n.fret + capo);
    const active = i < w.next;
    if (active) {
      min = Math.min(min, fret);
      max = Math.max(max, fret);
    }
    const k = active ? 5 : 1 / (1 + (n.startTick - tick) / 900);
    total += k * fret;
    weight += k;
  }
  const center = weight ? total / weight : ((t.notes[w.next] ?? t.notes[w.next - 1])?.fret ?? 5);
  return Math.max(span, Math.min(24 - span, Math.max(max - span, Math.min(min + span, center))));
}
export function surface(canvas: HTMLCanvasElement, portrait = false) {
  const dpr = Math.min(window.devicePixelRatio || 1, portrait ? 2 : Infinity),
    width = canvas.clientWidth,
    height = canvas.clientHeight;
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext('2d')!;
  ctx.scale(dpr, dpr);
  return { ctx, width, height, dpr };
}

export function interpolateTick(
  t: TrackNoteTimeline,
  anchor: number,
  elapsed: number,
  speed: number,
  end: number,
) {
  if (elapsed <= 0) return anchor;
  return Math.min(end, t.tickAt(t.timeAt(anchor) + Math.min(100, elapsed) * speed));
}
