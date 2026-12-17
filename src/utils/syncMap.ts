import type { SyncPoint } from '@/types/music';

// Last edit wins for duplicate bars. Discard impossible crossings rather
// than introducing a zero or negative playback rate.
export function orderedPoints(points: readonly SyncPoint[] = []) {
  const bars = new Map<number, SyncPoint>();
  for (const p of points) {
    if (
      Number.isInteger(p.barIndex) &&
      p.barIndex >= 0 &&
      Number.isFinite(p.audioTimeMs) &&
      p.audioTimeMs >= 0
    )
      bars.set(p.barIndex, { barIndex: p.barIndex, audioTimeMs: p.audioTimeMs });
  }
  let last = -1;
  return [...bars.values()]
    .sort((a, b) => a.barIndex - b.barIndex)
    .filter((p) => {
      if (p.audioTimeMs <= last) return false;
      last = p.audioTimeMs;
      return true;
    });
}

export function syncMap(points: readonly SyncPoint[], barTimes: readonly number[], offset = 0) {
  const anchors = orderedPoints(points).flatMap((p) => {
    const score = barTimes[p.barIndex];
    return score === undefined || !Number.isFinite(score)
      ? []
      : [{ score, audio: p.audioTimeMs + offset }];
  });
  // Continue at normal speed beyond the marked region. This also gives
  // the legacy translation for a single point.
  function segment(t: number, key: 'score' | 'audio') {
    let lo = 0,
      hi = anchors.length;
    while (lo < hi) {
      const m = (lo + hi) >>> 1;
      if (anchors[m]![key] <= t) lo = m + 1;
      else hi = m;
    }
    const a = anchors[lo - 1],
      b = anchors[lo];
    const rate = a && b && b.score > a.score ? (b.audio - a.audio) / (b.score - a.score) : 1;
    return { origin: a ?? b ?? { score: 0, audio: offset }, rate };
  }
  return {
    toAudio(ms: number) {
      const { origin, rate } = segment(ms, 'score');
      return Math.max(0, origin.audio + (ms - origin.score) * rate);
    },
    toScore(ms: number) {
      const { origin, rate } = segment(ms, 'audio');
      return Math.max(0, origin.score + (ms - origin.audio) / rate);
    },
    rateAt(ms: number) {
      return segment(ms, 'score').rate;
    },
  };
}
