import type { AlphaTabApi, model } from '@coderline/alphatab';
import type { PitchPoint, TimelineNoteEvent, TrackNoteTimeline } from '@/types/music';
import { midiToNoteName } from '@/utils/musicMath';

const emptyPoints: readonly PitchPoint[] = Object.freeze([]);
function points(source: model.BendPoint[] | null) {
  return source?.length
    ? Object.freeze(source.map(({ offset, value }) => Object.freeze({ offset, value })))
    : emptyPoints;
}

// Match alphaTab's MIDI articulation lengths, including a let-ring voice
// ending at the next attack on that string, rest, or one measure.
function duration(n: model.Note, beat: model.Beat, tempo: number) {
  const length = beat.playbackDuration;
  if (n.isDead || n.isPalmMute)
    return Math.min(length, Math.floor((tempo * (n.isDead ? 30 : 80)) / 60));
  if (n.isStaccato) return Math.floor(length / 2);
  if (!n.isLetRing && !beat.isLetRing) return length;
  let end = length;
  const limit = beat.voice.bar.masterBar.calculateDuration();
  for (let b = beat.nextBeat; b && !b.isRest && !b.hasNoteOnString(n.string); b = b.nextBeat) {
    end = b.absolutePlaybackStart - beat.absolutePlaybackStart + b.playbackDuration;
    if (end >= limit) return limit;
  }
  return end;
}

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

type Point = { tick: number; ms: number; bpm: number; rate: number };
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
  const tempos: Point[] = [
    { tick: 0, ms: 0, bpm: score.tempo || 120, rate: 60000 / 960 / (score.tempo || 120) },
  ];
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
        if (last.tick === tick) {
          last.rate = rate;
          last.bpm = tempo;
        } else if (last.rate !== rate) tempos.push({ tick, ms: timeAt(tick), bpm: tempo, rate });
      }
    }
  const tied = new Map<number, TimelineNoteEvent>();
  let sectionLabel = '',
    maxDuration = 0;
  for (const { masterBar, start } of bars) {
    const barIndex = masterBar.index;
    measureTicks.push(start);
    if (masterBar.section) {
      sectionLabel = masterBar.section.text || masterBar.section.marker;
      sectionMarkers.push(Object.freeze({ tick: start, label: sectionLabel }));
    }
    if (!staff || staff.isPercussion || score.tracks[index]?.playbackInfo.primaryChannel === 9)
      continue;
    for (const voice of staff.bars[barIndex]?.voices ?? [])
      for (const beat of voice.beats) {
        const startTick = start + beat.playbackStart;
        const tempo = tempos[Math.max(0, lowerBound(tempos, startTick + 1, byTick) - 1)]!.bpm;
        for (const n of beat.notes) {
          if (n.string <= 0 || (n.fret < 0 && !n.isDead)) continue;
          const endTick = startTick + duration(n, beat, tempo);
          maxDuration = Math.max(maxDuration, endTick - startTick);
          let tail = n;
          while (
            tail.tieDestination &&
            tail.tieDestination.beat.absolutePlaybackStart > tail.beat.absolutePlaybackStart
          )
            tail = tail.tieDestination;
          const soundingEnd =
            tail === n
              ? endTick
              : startTick +
                tail.beat.absolutePlaybackStart -
                beat.absolutePlaybackStart +
                duration(tail, tail.beat, tempo);
          const previous = n.tieOrigin ? tied.get(n.tieOrigin.id) : undefined;
          const noteVibrato = n.vibrato || previous?.noteVibrato || 0;
          const origin =
            n.hammerPullOrigin ?? (n.slideOrigin?.slideOutType === 2 ? n.slideOrigin : null);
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
              articulationEnd: startTick + beat.playbackDuration,
              soundingEnd,
              vibratoStart:
                previous?.noteVibrato === noteVibrato ? previous.vibratoStart : startTick,
              bendPoints: points(n.bendPoints),
              whammyPoints: points(beat.whammyBarPoints),
              bendType: n.bendType ?? 0,
              whammyType: beat.whammyBarType ?? 0,
              heldBend: n.tieOrigin?.bendPoints?.at(-1)?.value ?? previous?.heldBend ?? 0,
              slideFrom: n.slideOrigin?.fret ?? null,
              slideTo: n.slideTarget?.fret ?? null,
              slideIn: n.slideInType ?? 0,
              slideOut: n.slideOutType ?? 0,
              legatoFrom: origin?.fret ?? null,
              legatoTo: dest?.fret ?? null,
              harmonicType: n.harmonicType ?? 0,
              dead: !!n.isDead,
              tapping: !!(n.isLeftHandTapped || beat.tap),
              letRing: !!(n.isLetRing || beat.isLetRing),
              tremoloTicks: beat.tremoloPicking?.marks
                ? beat.tremoloPicking.getDurationAsTicks(beat.duration)
                : 0,
              tieFrom: n.tieOrigin?.id ?? null,
              tieTo: n.tieDestination?.id ?? null,
              noteVibrato,
              beatVibrato: beat.vibrato ?? 0,
              midiNote: n.realValue,
              noteName: midiToNoteName(n.realValue),
              vibrato: !!(noteVibrato || beat.vibrato),
              bendSemitones:
                (n.maxBendPoint?.value ??
                  n.bendPoints?.reduce((v, b) => Math.max(v, b.value), 0) ??
                  0) / 2,
              slideType: slide ? (down ? 'down' : 'up') : null,
              hammerPull: dest ? (dest.fret > n.fret ? 'H' : 'P') : null,
              palmMute: !!n.isPalmMute,
              harmonic: !!n.isHarmonic,
            }),
          );
          if (n.tieDestination) tied.set(n.id, notes[notes.length - 1]!);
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
