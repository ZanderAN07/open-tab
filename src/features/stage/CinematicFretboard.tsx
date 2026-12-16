import type { TrackInfo, TrackNoteTimeline } from '@/types/music';
import { cameraTarget, glide, surface, updateWindow } from './motion';

const woods = {
  maple: ['#916039', '#e3b577', '#d6a365', '#a46938', '#281b14'],
  rosewood: ['#281812', '#734832', '#513225', '#281713', '#e6deca'],
  ebony: ['#141414', '#383634', '#262522', '#11100f', '#c7c6b9'],
} as const;
export interface BoardOptions {
  wood: keyof typeof woods;
  flat: boolean;
  ghost: boolean;
  numbers: boolean;
  left: boolean;
}
const dots = [3, 5, 7, 9, 12, 15, 17, 19, 21, 24];
type Context = CanvasRenderingContext2D;
function gradient(c: Context, x: number, y: number, w: number, h: number, ...colors: string[]) {
  const g = c.createLinearGradient(x, y, x + w, y + h);
  colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
  return g;
}
function circle(c: Context, x: number, y: number, r: number) {
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
}
// Paint the detailed neck once in local coordinates. Only the camera and lights move.
function texture(
  width: number,
  h: number,
  step: number,
  dpr: number,
  count: number,
  wire: (f: number) => number,
  location: (f: number) => number,
  wood: BoardOptions['wood'],
  capo: number,
) {
  const canvas = document.createElement('canvas');
  const density = Math.min(dpr * 1.35, 8000 / width);
  canvas.width = Math.ceil(width * density);
  canvas.height = Math.ceil((h + 16) * density);
  const c = canvas.getContext('2d')!;
  c.scale(density, density);
  const colors = woods[wood];
  c.fillStyle = gradient(c, 0, 0, 0, h, colors[0], colors[1], colors[2], colors[1], colors[3]);
  c.fillRect(0, 0, width, h);
  let seed = 7;
  const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < h * 14; i++) {
    const y = random() * h,
      x = random() * (width + 600) - 600;
    c.beginPath();
    c.moveTo(x, y);
    c.bezierCurveTo(x + 140, y - 9 * random(), x + 300, y + 14 * random(), x + 600, y);
    c.strokeStyle = random() > 0.48 ? '#38160018' : '#ffefc613';
    c.lineWidth = random() ** 3 * 1.3 + 0.15;
    c.stroke();
  }
  c.fillStyle = gradient(c, 0, 0, 0, 7, '#ffefd985', '#ffefda00');
  c.fillRect(0, 0, width, 7);
  c.fillStyle = gradient(c, 0, h, 0, 12, '#2d160ecc', '#150c06', '#0f0c09');
  c.fillRect(0, h, width, 12);
  for (const f of dots) {
    const x = location(f),
      r = step * 0.34;
    c.fillStyle = gradient(
      c,
      x - r,
      h / 2 - r,
      r * 2,
      r * 2,
      colors[4],
      wood === 'maple' ? '#100d0b' : '#fff9e8',
      colors[4],
    );
    for (const k of f % 12 ? [0.5] : [0.25, 0.75]) {
      circle(c, x, h * k, r);
      c.fill();
      c.strokeStyle = '#0005';
      c.lineWidth = 0.9;
      c.stroke();
    }
  }
  for (let f = 0; f <= 24; f++) {
    const x = wire(f),
      r = f ? Math.max(2, h * 0.018) : 6;
    c.fillStyle = gradient(c, x, 0, 11, 0, '#220f00a6', '#220f0000');
    c.fillRect(x, 0, 11, h + 2);
    c.fillStyle = f
      ? gradient(
          c,
          x - r,
          0,
          2 * r,
          0,
          '#453d36',
          '#bebcb3',
          '#fffef3',
          '#a7a398',
          '#5a5650',
          '#27231e',
        )
      : gradient(c, x - r, 0, 2 * r, 0, '#a99e89', '#fff6d9', '#c9b997');
    c.beginPath();
    c.roundRect(x - r, 0, r * 2, h + 2, r * 0.6);
    c.fill();
  }
  for (let i = 0; i < count; i++) {
    const y = (i + 0.65) * step,
      r = 0.55 + 1.55 * (i / (count - 1)) ** 1.8,
      wound = i >= count - 3;
    c.fillStyle = gradient(c, 0, y + 1, 0, r * 3, '#1b0e0466', '#1b0e0400');
    c.fillRect(0, y + 1, width, r * 3);
    c.fillStyle = gradient(
      c,
      0,
      y - r,
      0,
      2 * r,
      '#312c24',
      wound ? '#f7d9ac' : '#ffffff',
      '#88847b',
      '#26221c',
    );
    c.fillRect(0, y - r, width, 2 * r);
    if (wound) {
      c.fillStyle = '#21190c80';
      for (let x = 0; x < width; x += 1.45) c.fillRect(x, y - r, 0.48, r * 2);
    }
  }
  if (capo) {
    const x = location(capo);
    c.fillStyle = gradient(c, x - 9, 0, 18, 0, '#121212', '#57534d', '#151514');
    c.fillRect(x - 9, 0, 18, h);
  }
  return canvas;
}

export function CinematicFretboard(
  canvas: HTMLCanvasElement,
  t: TrackNoteTimeline,
  track: TrackInfo,
  options: BoardOptions,
) {
  const { ctx: c, width: w, height, dpr } = surface(canvas);
  const count = track.tuningMidi.length,
    capo = track.capo;
  const angle = options.flat
    ? 0
    : Math.min(w / height < 1.3 ? 0.63 : 0.28, Math.atan((height * 0.86) / w));
  const h = Math.min(height * 0.41, w * 0.32, 215),
    step = h / (count + 0.3);
  const length = Math.min(3500, Math.max(930, Math.min(w * 3.55, height * 5.3)));
  const wire = (f: number) => 8 + length * (1 - 2 ** (-f / 12));
  const location = (f: number) => (f <= 0 ? 8 : (wire(f) + wire(f - 1)) / 2);
  const width = wire(24) + Math.min(460, w * 0.4);
  const board = texture(width, h, step, dpr, count, wire, location, options.wood, capo);
  const win = { first: 0, next: 0, last: 0 };
  let camera = NaN;
  const span = Math.min(5, Math.max(1.5, (w / length) * 7));
  const radius = step * 0.41;
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, radius * 3.8);
  glow.addColorStop(0, 'white');
  glow.addColorStop(0.18, '#f4fff8');
  glow.addColorStop(0.26, '#abffcf');
  glow.addColorStop(0.34, '#73faba9e');
  glow.addColorStop(0.62, '#72ffbd48');
  glow.addColorStop(1, '#50ffae00');
  function draw(tick: number, dt: number, speed: number, playing: boolean) {
    updateWindow(win, t, tick, speed);
    const target = location(cameraTarget(t, win, tick, capo, span));
    camera = Number.isNaN(camera) ? target : glide(camera, target, dt);
    c.clearRect(0, 0, w, height);
    c.save();
    c.translate(w * 0.5, height * 0.48);
    c.rotate(angle);
    if (options.left) c.scale(-1, 1);
    c.translate(-camera, -h / 2);
    c.drawImage(board, 0, 0, width, h + 16);
    if (options.numbers) {
      c.fillStyle = '#bab6a9';
      c.font = '500 ' + Math.min(15, step * 0.65) + 'px system-ui';
      c.textAlign = 'center';
      for (const f of dots) {
        c.save();
        c.translate(location(f), h + 34);
        if (options.left) c.scale(-1, 1);
        c.rotate(-angle);
        c.fillText(String(f), 0, 0);
        c.restore();
      }
    }
    const nextTick = t.notes[win.next]?.startTick;
    for (let i = win.first; i < t.notes.length; i++) {
      const n = t.notes[i]!,
        future = i >= win.next;
      if (future && (!options.ghost || n.startTick !== nextTick)) break;
      const x = location(n.fret + capo),
        y = (count - n.stringNumber + 0.65) * step;
      if (future) {
        circle(c, x, y, radius);
        c.strokeStyle = 'rgba(220,238,226,.28)';
        c.lineWidth = 1.7;
        c.stroke();
        continue;
      }
      const now = t.timeAt(tick),
        release = Math.max(0, now - n.endMs);
      if ((!playing && tick >= n.endTick) || release > 110) continue;
      c.save();
      c.globalAlpha =
        Math.min(1, playing ? 0.58 + (now - n.startMs) / 55 : 1) * (1 - release / 110);
      c.shadowBlur = 9;
      c.shadowColor = '#61ffb6';
      c.fillStyle = '#cbffe5';
      c.fillRect(0, y - 1, width, 2);
      c.shadowBlur = 0;
      c.translate(x, y);
      c.fillStyle = glow;
      const r = radius * 3.8;
      c.fillRect(-r, -r, r * 2, r * 2);
      c.restore();
    }
    c.restore();
    return Math.abs(camera - target) > 0.05;
  }
  return draw;
}
