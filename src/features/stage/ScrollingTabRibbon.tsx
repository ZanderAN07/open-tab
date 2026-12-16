import { lowerBound } from '@/engines/timeline';
import type { TimelineNoteEvent, TrackInfo, TrackNoteTimeline } from '@/types/music';
import { midiToNoteName } from '@/utils/musicMath';
import type { useTranslation } from '@/i18n/useTranslation';
import { firstNote, surface } from './motion';

function bendLabel(v: number) {
  return ['', '1/4', '1/2', '¾', 'full', '1¼', '1½', '1¾'][Math.round(v * 2)] ?? String(v / 2);
}
function annotation(n: TimelineNoteEvent, t: ReturnType<typeof useTranslation>['t']) {
  const signs = [],
    names = [];
  if (n.bendSemitones) {
    const amount = bendLabel(n.bendSemitones);
    signs.push(amount === 'full' ? t('stage.full') : amount);
    names.push(t('stage.bend') + ' ' + (amount === 'full' ? t('stage.full') : amount));
  }
  if (n.vibrato) {
    names.push(t('stage.vibrato'));
  }
  if (n.slideType) {
    signs.push(n.slideType === 'up' ? '/' : '\\');
    names.push(t('stage.slide'));
  }
  if (n.hammerPull) {
    signs.push(n.hammerPull);
    names.push(t(n.hammerPull === 'H' ? 'stage.hammer' : 'stage.pull'));
  }
  if (n.palmMute) {
    signs.push('P.M.');
    names.push(t('stage.mute'));
  }
  if (n.harmonic) {
    signs.push('◇');
    names.push(t('stage.harmonic'));
  }
  if (n.letRing) names.push(t('stage.ring'));
  if (n.tapping) {
    signs.push('T');
    names.push(t('stage.tap'));
  }
  if (n.dead) names.push(t('stage.dead'));
  if (n.tremoloTicks) names.push(t('stage.tremolo'));
  if (n.whammyPoints.length) names.push(t('stage.whammy'));
  return { sign: signs.join(' '), name: names.join(' · '), text: n.dead ? '×' : String(n.fret) };
}
const identity = (n: number) => n;
export function ScrollingTabRibbon(
  canvas: HTMLCanvasElement,
  badge: HTMLElement,
  timeline: TrackNoteTimeline,
  track: TrackInfo,
  t: ReturnType<typeof useTranslation>['t'],
) {
  const { ctx: c, width: w, height: h } = surface(canvas);
  const count = track.tuningMidi.length;
  const labels = track.tuningMidi.map(midiToNoteName);
  if (labels[0] === 'E') labels[0] = 'e';
  const notes = timeline.notes,
    marks = notes.map((n) => annotation(n, t));
  const head = w * 0.28,
    step = Math.min(39, h / (count + 1)),
    top = (h - step * (count - 1)) / 2;
  const font = Math.min(21, step * 0.61),
    scale = Math.max(126, Math.min(186, w * 0.175)) / 960;
  // Reserve enough room for adjacent two-digit frets, including grace notes.
  const widths = new Float32Array(notes.length).fill(step * 0.98);
  const lastByString = new Map<number, number>();
  notes.forEach((note, i) => {
    const prev = lastByString.get(note.stringNumber);
    if (prev !== undefined) {
      const gap = (note.startTick - notes[prev]!.startTick) * scale;
      if (gap > 0) {
        const limit = Math.max(6, gap - 4);
        widths[prev] = Math.min(widths[prev]!, limit);
        widths[i] = Math.min(widths[i]!, limit);
      }
    }
    lastByString.set(note.stringNumber, i);
  });
  // A dedicated lane above each string keeps ornaments out of the digits.
  const dashed = [4, 3],
    solid: number[] = [];
  function phrase(n: TimelineNoteEvent, x: number, y: number, active: boolean, played: boolean) {
    const length = (n.endTick - n.startTick) * scale;
    const start = x + Math.min(15, step * 0.53),
      end = x + length - Math.min(15, step * 0.53);
    const lane = y - step * 0.48,
      rise = step * 0.19;
    if (end - start < 4) return;
    c.strokeStyle = active ? '#aeedca' : played ? '#67655c' : '#aaa99f';
    c.lineWidth = 1.15;
    c.beginPath();
    if (n.bendPoints.length) {
      const peak = Math.max(1, n.bendSemitones * 2);
      let px = start,
        py = lane;
      for (let j = 0; j < n.bendPoints.length; j++) {
        const p = n.bendPoints[j]!,
          nx = start + ((end - start) * p.offset) / 60,
          ny = lane + rise * (0.5 - p.value / peak);
        if (!j) c.moveTo(nx, ny);
        else c.bezierCurveTo((px + nx) * 0.5, py, (px + nx) * 0.5, ny, nx, ny);
        px = nx;
        py = ny;
      }
      c.moveTo(px - 3, py - 2);
      c.lineTo(px, py);
      c.lineTo(px - 3, py + 2);
    } else if (n.hammerPull || n.tieTo !== null) {
      c.moveTo(start, lane + rise * 0.4);
      c.quadraticCurveTo((start + end) * 0.5, lane - rise * 1.45, end, lane + rise * 0.4);
    } else if (n.slideType) {
      const dy = n.slideType === 'up' ? 1 : -1;
      c.moveTo(start, y + dy * rise);
      c.lineTo(end, y - dy * rise);
    }
    if (n.vibrato) {
      const baseline = n.bendPoints.length ? y - step * 0.26 : lane;
      const a = step * (n.noteVibrato === 2 || n.beatVibrato === 2 ? 0.12 : 0.075);
      c.moveTo(start, baseline);
      for (let u = start + 1; u <= end; u++)
        c.lineTo(u, baseline + a * Math.sin((u - start) * 0.63));
    }
    c.stroke();
    if (n.letRing || n.palmMute) {
      c.setLineDash(dashed);
      c.beginPath();
      c.moveTo(start, lane);
      c.lineTo(end, lane);
      c.stroke();
      c.setLineDash(solid);
    }
  }
  const feather = c.createLinearGradient(0, 0, 0, h);
  feather.addColorStop(0, '#9ee2bc00');
  feather.addColorStop(0.2, '#b8cebf');
  feather.addColorStop(0.8, '#b8cebf');
  feather.addColorStop(1, '#9ee2bc00');
  let previous = '';
  function draw(tick: number) {
    c.clearRect(0, 0, w, h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = '500 ' + Math.min(14, step * 0.5) + 'px system-ui';
    for (let i = 0; i < count; i++) {
      const y = top + i * step;
      c.fillStyle = '#98968b';
      c.fillText(labels[i]!, w * 0.046, y);
      c.fillStyle = '#edebe42b';
      c.fillRect(w * 0.08, y, w * 0.88, 1);
    }
    c.fillStyle = feather;
    c.fillRect(head, 0, 1, h);
    const left = tick - head / scale,
      right = tick + (w - head) / scale;
    for (
      let i = lowerBound(timeline.measureTicks, left, identity);
      i < timeline.measureTicks.length;
      i++
    ) {
      const x = head + (timeline.measureTicks[i]! - tick) * scale;
      if (x > w * 0.96) break;
      if (x > w * 0.08) {
        c.fillStyle = '#edebe41c';
        c.fillRect(x, top, 1, step * (count - 1));
      }
    }
    let name = '';
    c.save();
    c.beginPath();
    c.rect(w * 0.08, 0, w * 0.88, h);
    c.clip();
    for (
      let i = firstNote(timeline, Math.min(left, tick - timeline.maxDuration));
      i < notes.length;
      i++
    ) {
      const n = notes[i]!,
        mark = marks[i]!;
      if (n.startTick > right) break;
      const active = n.startTick <= tick && tick < n.endTick,
        played = tick >= n.endTick;
      if (active && mark.name && !name) name = mark.name;
      const x = head + (n.startTick - tick) * scale,
        y = top + (count - n.stringNumber) * step;
      if (x > w * 0.96) continue;
      c.globalAlpha = Math.max(
        0,
        Math.min(1, ((x + (n.endTick - n.startTick) * scale) / w - 0.08) * 8, (0.96 - x / w) * 9),
      );
      phrase(n, x, y, active, played);
      if (x < w * 0.08) continue;
      c.globalAlpha = Math.min(1, (x / w - 0.08) * 8, (0.96 - x / w) * 9);
      const size = active ? font * 1.08 : font;
      c.fillStyle = '#191915';
      const cutout = Math.min(widths[i]! + 2, size * 1.48);
      c.fillRect(x - cutout / 2, y - size * 0.47, cutout, size);
      const tone = played ? Math.round(88 + 126 * Math.exp(-(tick - n.endTick) / 135)) : 0;
      c.fillStyle = active
        ? '#f4fff8'
        : played
          ? 'rgb(' + tone + ' ' + (tone - 1) + ' ' + (tone - 9) + ')'
          : '#eceae2';
      if (active) {
        c.shadowColor = '#9ee2bc';
        c.shadowBlur = 14;
      }
      c.font = '600 ' + size + 'px system-ui';
      c.fillText(mark.text, x, y, widths[i]!);
      c.shadowBlur = 0;
      if (mark.sign) {
        c.font = '500 ' + Math.min(12, step * 0.42) + 'px system-ui';
        c.fillStyle = played ? '#66645d' : active ? '#9ee2bc' : '#c0beb4';
        c.fillText(mark.sign, x, y - step * 0.54, Math.min(step * 0.92, widths[i]! + 2));
      }
    }
    c.restore();
    c.globalAlpha = 1;
    if (previous !== name) {
      if (name) badge.textContent = name;
      badge.style.opacity = name ? '1' : '0';
      previous = name;
    }
  }
  return { draw, scale, head };
}
