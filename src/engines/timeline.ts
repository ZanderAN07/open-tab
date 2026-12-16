import type { AlphaTabApi, model } from '@coderline/alphatab';
import type { TimelineNoteEvent, TrackNoteTimeline } from '@/types/music';
import { midiToNoteName } from '@/utils/musicMath';

export function lowerBound<T>(items: readonly T[], value: number, key: (item: T) => number) {
  let lo = 0,
    hi = items.length;
  while (lo < hi) {
    const mid = (lo + hi) >>> 1;
    if (key(items[mid]!) < value) lo = mid + 1;
    else hi = mid;
  }
  return lo;
}

// alphaTab offsets run from 0 to 60 and values are quarter tones.
const envelope = (points?: model.BendPoint[] | null) =>
  Object.freeze((points ?? []).map(({ offset, value }) => Object.freeze({ offset, value })));
type Point = { tick: number; ms: number; rate: number };
const byTick = (p: Point) => p.tick;
const byTime = (p: Point) => p.ms;
export function extractTimeline(
  score: model.Score,
  index: number,
  cache: AlphaTabApi['tickCache'] = null,
): TrackNoteTimeline {
  const staff = score.tracks[index]?.staves[0];
  const notes: TimelineNoteEvent[] = [],
    measureTicks: number[] = [],
    sectionMarkers: { tick: number; label: string }[] = [];
  const tempos: Point[] = [{ tick: 0, ms: 0, rate: 60000 / 960 / (score.tempo || 120) }];
  function timeAt(tick: number) {
    const p = tempos[Math.max(0, lowerBound(tempos, tick, byTick) - 1)]!;
    return p.ms + (tick - p.tick) * p.rate;
  }
  function tickAt(ms: number) {
    const p = tempos[Math.max(0, lowerBound(tempos, ms, byTime) - 1)]!;
    return p.tick + (ms - p.ms) / p.rate;
  }
  const bars = cache?.masterBars.length
    ? cache.masterBars
    : score.masterBars.map((masterBar) => ({
        masterBar,
        start: masterBar.start,
        tempoChanges: masterBar.tempoAutomations.map((a) => ({
          tick: masterBar.start + a.ratioPosition * masterBar.calculateDuration(),
          tempo: a.value,
        })),
      }));
  for (const bar of bars)
    for (const { tick, tempo } of bar.tempoChanges) {
      const last = tempos[tempos.length - 1]!;
      if (tempo > 0 && tick >= last.tick) {
        const rate = 60000 / 960 / tempo;
        if (last.tick === tick) last.rate = rate;
        else if (last.rate !== rate) tempos.push({ tick, ms: timeAt(tick), rate });
      }
    }
  let sectionLabel = '',
    maxDuration = 0;
  for (const { masterBar, start } of bars) {
    const barIndex = masterBar.index;
    measureTicks.push(start);
    if (masterBar.section) {
      sectionLabel = masterBar.section.text || masterBar.section.marker;
      sectionMarkers.push(Object.freeze({ tick: start, label: sectionLabel }));
    }
    if (!staff || staff.isPercussion || score.tracks[index]?.playbackInfo.primaryChannel === 9) continue;
    for (const voice of staff.bars[barIndex]?.voices ?? [])
      for (const beat of voice.beats) {
        const startTick = start + beat.playbackStart,
          endTick = startTick + beat.playbackDuration;
        for (const n of beat.notes) {
          if (n.string <= 0 || (n.fret < 0 && !n.isDead)) continue;
          maxDuration = Math.max(maxDuration, beat.playbackDuration);
          const dest = n.hammerPullDestination;
          const slide = n.slideOutType || n.slideInType;
          const down = n.slideTarget
            ? n.slideTarget.fret < n.fret
            : n.slideOutType
              ? n.slideOutType === 4
              : n.slideInType === 2;
          notes.push(
            Object.freeze({
              id: start + '-' + n.id,
              startTick,
              endTick,
              startMs: timeAt(startTick),
              endMs: timeAt(endTick),
              barIndex,
              beatIndex: beat.index,
              sectionLabel,
              stringNumber: n.string,
              fret: Math.max(0, n.fret),
              bend: envelope(n.bendPoints),
              whammy: envelope(beat.whammyBarPoints),
              wide: (n.vibrato || beat.vibrato) === 2,
              beatVibrato: !n.vibrato && !!beat.vibrato,
              slideFrom: n.slideInType ? Math.max(0, n.fret + (n.slideInType === 2 ? 2 : -2)) : n.fret,
              slideTo:
                n.slideTarget?.fret ?? (n.slideOutType ? Math.max(0, n.fret + (down ? -3 : 3)) : n.fret),
              dead: !!n.isDead,
              tied: !!n.isTieDestination,
              ring: !!(n.isLetRing || beat.isLetRing),
              tapped: !!(beat.tap || n.isLeftHandTapped),
              legato: !!n.isHammerPullDestination,
              harmonicKind: n.harmonicType,
              tremoloTicks: beat.tremoloPicking?.getDurationAsTicks(beat.duration) ?? 0,
              midiNote: n.realValue,
              noteName: midiToNoteName(n.realValue),
              vibrato: !!(n.vibrato || beat.vibrato),
              bendSemitones:
                (n.maxBendPoint?.value ?? n.bendPoints?.reduce((v, b) => Math.max(v, b.value), 0) ?? 0) /
                2,
              slideType: slide ? (down ? 'down' : 'up') : null,
              hammerPull: dest ? (dest.fret > n.fret ? 'H' : 'P') : null,
              palmMute: !!n.isPalmMute,
              harmonic: !!n.isHarmonic,
            }),
          );
        }
      }
  }
  notes.sort((a, b) => a.startTick - b.startTick || a.stringNumber - b.stringNumber);
  return Object.freeze({
    notes: Object.freeze(notes),
    measureTicks: Object.freeze(measureTicks),
    sectionMarkers: Object.freeze(sectionMarkers),
    maxDuration,
    timeAt,
    tickAt,
  });
}
