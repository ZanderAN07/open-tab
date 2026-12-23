import { feedback } from '@/features/live/session';
import { lowerBound } from '@/engines/timeline';
import type { TimelineNoteEvent, TrackInfo, TrackNoteTimeline } from '@/types/music';
import { midiToNoteName } from '@/utils/musicMath';
import type { useTranslation } from '@/i18n/useTranslation';
import { firstNote, surface } from './motion';

function bendLabel(v: number) {
  return ['', '1/4', '1/2', '¾', 'full', '1¼', '1½', '1¾'][Math.round(v * 4)] ?? String(v);
}
function annotation(n: TimelineNoteEvent, t: ReturnType<typeof useTranslation>['t']) {
  const signs = [],
    names = [];
  let bend = null;
  if (n.bendSemitones) {
    const amount = bendLabel(n.bendSemitones / 2);
    const release = (n.bendPoints.at(-1)?.value ?? 0) < n.bendSemitones * 2;
    const pre = (n.bendPoints[0]?.value ?? 0) > 0;
    bend = { amount, pre, release };
    if (pre) names.push(t('stage.preBend'));
    if (release) names.push(t('stage.release'));
    names.push(t('stage.bend') + ' ' + (amount === 'full' ? t('stage.full') : amount));
  }
  if (n.vibrato) {
    signs.push('∿∿∿');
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
  if (n.tapping) {
    signs.push('T');
    names.push(t('stage.tap'));
  }
  if (n.letRing) {
    signs.push('l.r.');
    names.push(t('stage.ring'));
  }
  if (n.tremoloTicks) {
    signs.push('///');
    names.push(t('stage.tremolo'));
  }
  if (n.whammyPoints.length) {
    signs.push('⌁');
    names.push(t('stage.whammy'));
  }
  if (n.harmonic) {
    signs.push(['', 'N.H.', 'A.H.', 'P.H.'][n.harmonicType] || '◇');
    names.push(t('stage.harmonic'));
  }
  return {
    bend,
    sign: signs.join(' '),
    name: names.join(' · '),
    text: n.dead ? '×' : n.tieFrom !== null ? '(' + n.fret + ')' : String(n.fret),
  };
}
// Follow tablature convention: the curve leaves the fret horizontally and
// reaches the arrow vertically. Pre-bends start upright instead.
function drawBend(
  c: CanvasRenderingContext2D,
  bend: NonNullable<ReturnType<typeof annotation>['bend']>,
  start: number,
  y: number,
  top: number,
  step: number,
  span: number,
) {
  const labelSize = Math.max(8, Math.min(17, step * 0.6));
  const tip = Math.max(labelSize + 4, top - step * 1.1, y - step * 2.7);
  const arrow = Math.min(10, step * 0.35);
  const peak = start + (bend.pre ? 0 : span * (bend.release ? 0.52 : 1));
  const stem = tip + arrow * 0.86;
  c.save();
  c.strokeStyle = c.fillStyle;
  c.lineWidth = Math.max(1.2, arrow * 0.19);
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(start, y);
  c.quadraticCurveTo(peak, y, peak, stem);
  c.stroke();
  function head(x: number, at: number, height: number) {
    c.beginPath();
    c.moveTo(x, at);
    c.lineTo(x - arrow * 0.48, at + height);
    c.lineTo(x + arrow * 0.48, at + height);
    c.closePath();
    c.fill();
  }
  head(peak, tip, arrow);
  if (bend.release) {
    const end = start + span;
    c.beginPath();
    c.moveTo(peak + arrow * 0.6, stem);
    c.quadraticCurveTo(end, stem, end, y - arrow * 0.86);
    c.stroke();
    head(end, y, -arrow);
  }
  c.font = '500 ' + labelSize + 'px system-ui';
  c.fillText(
    bend.amount,
    peak,
    tip - labelSize * 0.72,
    Math.max(14, Math.min(span + 6, labelSize * 2.4)),
  );
  c.restore();
}
const identity = (n: number) => n;
export function ScrollingTabRibbon(
  canvas: HTMLCanvasElement,
  badge: HTMLElement,
  timeline: TrackNoteTimeline,
  track: TrackInfo,
  t: ReturnType<typeof useTranslation>['t'],
  labelsOn = true,
  annotations = true,
  portrait = false,
) {
  const { ctx: c, width: w, height: h } = surface(canvas, portrait);
  const count = track.tuningMidi.length;
  const labels = track.tuningMidi.map(midiToNoteName);
  if (labels[0] === 'E') labels[0] = 'e';
  const notes = timeline.notes,
    marks = notes.map((n) => annotation(n, t));
  const hasBends = annotations && marks.some((mark) => mark.bend);
  const head = w * 0.28,
    step = Math.min(39, h / (count + (hasBends ? 1.7 : 1))),
    top = (h - step * (count - 1)) / 2 + (hasBends ? step * 0.65 : 0);
  const font = Math.max(9, Math.min(21, step * (portrait ? 0.82 : 0.73))),
    scale = Math.max(126, Math.min(186, w * 0.175)) / 960;
  // Reserve enough room for adjacent two-digit frets, including grace notes.
  const widths = new Float32Array(notes.length).fill(step * 0.98);
  // Bound each arrow by the next onset, even when it is on another string.
  const spaces = new Float32Array(notes.length);
  let next = Infinity;
  for (let i = notes.length - 1; i >= 0; i--) {
    const n = notes[i]!;
    const following = notes[i + 1];
    if (following && following.startTick > n.startTick) next = following.startTick;
    spaces[i] = (next - n.startTick) * scale;
  }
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
  const feather = c.createLinearGradient(0, 0, 0, h);
  feather.addColorStop(0, '#9ee2bc00');
  feather.addColorStop(0.2, '#b8cebf');
  feather.addColorStop(0.8, '#b8cebf');
  feather.addColorStop(1, '#9ee2bc00');
  const noteHaloRadius = font * 1.35;
  const noteHalo = c.createRadialGradient(0, 0, 0, 0, 0, noteHaloRadius);
  noteHalo.addColorStop(0, '#9ee2bc80');
  noteHalo.addColorStop(0.45, '#9ee2bc30');
  noteHalo.addColorStop(1, '#9ee2bc00');
  // Precompute fret text widths once so bend geometry avoids per-frame measureText
  const textWidths = new Float32Array(notes.length);
  c.font = '600 ' + font + 'px system-ui';
  const measured = new Map<string, number>();
  for (let i = 0; i < marks.length; i++) {
    const txt = marks[i]!.text;
    let tw = measured.get(txt);
    if (tw === undefined) {
      tw = c.measureText(txt).width;
      measured.set(txt, tw);
    }
    textWidths[i] = tw;
  }
  const activeFont = '600 ' + font * 1.12 + 'px system-ui';
  const normalFont = '600 ' + font + 'px system-ui';
  const signFont = '500 ' + Math.min(12, step * 0.42) + 'px system-ui';
  const labelFont = '500 ' + Math.max(8, Math.min(14, step * 0.58)) + 'px system-ui';
  let previous = '';
  function draw(tick: number) {
    c.clearRect(0, 0, w, h);
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.font = labelFont;
    for (let i = 0; i < count; i++) {
      const y = top + i * step;
      c.fillStyle = '#98968b';
      if (labelsOn) c.fillText(labels[i]!, w * 0.046, y);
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
    let namedBend = false;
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
      if (annotations && active && mark.name && (!name || (mark.bend && !namedBend))) {
        name = mark.name;
        namedBend = !!mark.bend;
      }
      const x = head + (n.startTick - tick) * scale,
        y = top + (count - n.stringNumber) * step;
      if (x < w * 0.08 || x > w * 0.96) continue;
      c.globalAlpha = Math.min(1, (x / w - 0.08) * 8, (0.96 - x / w) * 9);
      const size = active ? font * 1.12 : font;
      c.fillStyle = '#191915';
      const cutout = Math.min(widths[i]! + 2, size * 1.48);
      c.fillRect(x - cutout / 2, y - size * 0.47, cutout, size);
      if (active) {
        c.save();
        c.translate(x, y);
        c.fillStyle = noteHalo;
        c.fillRect(-noteHaloRadius, -noteHaloRadius, noteHaloRadius * 2, noteHaloRadius * 2);
        c.restore();
      }
      const tone = played ? Math.round(88 + 126 * Math.exp(-(tick - n.endTick) / 135)) : 0;
      c.fillStyle = active
        ? '#f4fff8'
        : played
          ? 'rgb(' + tone + ' ' + (tone - 1) + ' ' + (tone - 9) + ')'
          : '#eceae2';
      c.font = active ? activeFont : normalFont;
      c.fillText(mark.text, x, y, widths[i]!);
      if (annotations && mark.bend) {
        const inset = Math.min(widths[i]!, textWidths[i]! * (active ? 1.12 : 1)) / 2 + 4;
        const span = Math.max(7, Math.min(step * 3.3, spaces[i]! - inset - font * 0.9));
        c.fillStyle = played ? '#86847b' : active ? '#9ee2bc' : '#e2eee8';
        // Fade the whole symbol in together as its arrowhead enters the ribbon.
        const room = w * 0.96 - x - inset - (mark.bend.pre && !mark.bend.release ? 0 : span);
        if (room > 0) {
          const opacity = c.globalAlpha;
          c.globalAlpha *= Math.min(1, room / step);
          drawBend(c, mark.bend, x + inset, y, top, step, span);
          c.globalAlpha = opacity;
        }
      }
      if (annotations && mark.sign) {
        c.font = signFont;
        c.fillStyle = played ? '#66645d' : active ? '#9ee2bc' : '#c0beb4';
        c.fillText(mark.sign, x, y - step * 0.65, Math.min(44, widths[i]! + 2));
      }
    }
    c.globalAlpha = 1;
    const grade = feedback.grade;
    if (grade && performance.now() < feedback.until) {
      c.fillStyle = grade === 'perfect' ? '#9ee2bc' : grade === 'miss' ? '#f29a88' : '#efc07a';
      c.font = '600 ' + Math.min(15, step * 0.58) + 'px system-ui';
      c.textBaseline = 'top';
      c.fillText(t(`live.${grade}`), head, 1);
    }
    if (previous !== name) {
      if (name) badge.textContent = name;
      badge.style.opacity = name ? '1' : '0';
      previous = name;
    }
  }
  return { draw, scale, head, lookAhead: (w * 0.64) / scale };
}
