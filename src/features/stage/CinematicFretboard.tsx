import {
  bendTravel,
  calculateNoteEnvelope,
  calculateStringDisplacement,
  contactPulse,
  evaluateBendEnvelope,
  evaluateSlidePosition,
  evaluateVibrato,
  evaluateWhammy,
} from './physics';
import type {
  VibratoSettingsConfig,
  TimelineNoteEvent,
  TrackInfo,
  TrackNoteTimeline,
} from '@/types/music';
import { cameraTarget, glide, surface, updateWindow } from './motion';

const woods = {
  maple: ['#916039', '#e3b577', '#d6a365', '#a46938', '#281b14'],
  rosewood: ['#281812', '#734832', '#513225', '#281713', '#e6deca'],
  ebony: ['#141414', '#383634', '#262522', '#11100f', '#c7c6b9'],
} as const;
export interface BoardOptions {
  wood: keyof typeof woods;
  camera: 'cinematic' | 'horizontal' | 'fixed';
  vibration: boolean;
  expressive: boolean;
  zoom: boolean;
  intensity: number;
  glow: number;
  preset: VibratoSettingsConfig;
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
// The cached substrate contains only timber and hardware.
function texture(
  width: number,
  h: number,
  step: number,
  dpr: number,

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
  // Cross-grain satin reflection and darkened rolled edges.
  c.fillStyle = gradient(
    c,
    0,
    0,
    0,
    h,
    '#190a0060',
    '#fff5d314',
    '#ffffff00',
    '#fff7d91e',
    '#190a0060',
  );
  c.fillRect(0, 0, width, h);
  c.fillStyle = gradient(c, 0, 0, width, h, '#210c002c', '#ffefd510', '#ffffff00', '#35170040');
  c.fillRect(0, 0, width, h);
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
      c.shadowColor = '#18090088';
      c.shadowBlur = 3;
      c.fill();
      c.shadowBlur = 0;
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
  const angle =
    options.camera === 'horizontal'
      ? 0
      : Math.min(w / height < 1.3 ? 0.63 : 0.28, Math.atan((height * 0.86) / w));
  const h = Math.min(height * 0.41, w * 0.32, 215),
    step = h / (count + 0.3);
  const length = Math.min(3500, Math.max(930, Math.min(w * 3.55, height * 5.3)));
  const wire = (f: number) => 8 + length * (1 - 2 ** (-f / 12));
  const location = (f: number) => (f <= 0 ? 8 : (wire(f) + wire(f - 1)) / 2);
  const width = wire(24) + Math.min(460, w * 0.4);
  const board = texture(width, h, step, dpr, wire, location, options.wood, capo);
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
  const expressive = options.expressive ? options.intensity : 0;
  const strings = Array.from({ length: count }, (_, i) => ({
    base: (i + 0.65) * step,
    x: 0,
    y: 0,
    travel: 0,
    energy: 0,
    pulse: 0,
    gauge: 0.95 + 3 * (i / (count - 1)) ** 1.65,
    wound: i >= count - 3,
    note: null as TimelineNoteEvent | null,
  }));
  const winding = [0.55, 1.12],
    solid: number[] = [];
  let zoom = 1;
  const fixed = options.camera === 'fixed';
  const bridge = wire(0) + length;
  function draw(tick: number, dt: number, speed: number, playing: boolean) {
    updateWindow(win, t, tick, speed);
    let low = 24,
      high = 0,
      whammy = 0;
    for (const s of strings) {
      s.note = null;
      s.energy = 0;
      s.travel = 0;
      s.pulse = 0;
      s.x = width * 0.5;
      s.y = s.base;
    }
    for (let i = win.first; i < win.last; i++) {
      const n = t.notes[i]!;
      if (n.endTick > tick) {
        low = Math.min(low, n.fret);
        high = Math.max(high, n.fret);
      }
      if (i >= win.next) continue;
      const s = strings[count - n.stringNumber];
      if (!s || (!playing && n.endTick <= tick)) continue;
      const energy = calculateNoteEnvelope(n, tick);
      if (energy <= 0) continue;
      s.note = n;
      s.energy = energy;
      const pitch = evaluateWhammy(n, tick);
      if (Math.abs(pitch) > Math.abs(whammy)) whammy = pitch;
    }
    const targetZoom = fixed
      ? Math.min(1, (w * 0.85) / wire(24))
      : options.zoom && high >= low
        ? Math.max(0.75, 1.09 - (high - low) * 0.025)
        : 1;
    zoom =
      Number.isNaN(camera) || !options.intensity ? targetZoom : glide(zoom, targetZoom, dt * 0.46);
    const target = fixed ? wire(24) / 2 : location(cameraTarget(t, win, tick, capo, span / zoom));
    camera = Number.isNaN(camera) || !options.intensity ? target : glide(camera, target, dt);
    let minX = Infinity,
      maxX = -Infinity;
    for (const s of strings) {
      const n = s.note;
      s.travel = whammy * 0.065 * step * expressive;
      if (!n) continue;
      const fret = expressive ? evaluateSlidePosition(n, tick) : n.fret;
      s.x = location(Math.min(24, fret + capo));
      if (tick < n.endTick) {
        minX = Math.min(minX, s.x);
        maxX = Math.max(maxX, s.x);
      }
      const direction = n.stringNumber > count / 2 ? 1 : -1;
      s.pulse = contactPulse(n, tick) * expressive;
      const vibrato = options.vibration ? evaluateVibrato(n, tick, options.preset) : 0;
      const pull = n.legatoFrom !== null && n.legatoFrom > n.fret ? -0.16 * s.pulse : 0;
      const pick =
        options.vibration && !n.dead && n.tieFrom === null && n.legatoFrom === null
          ? 0.038 *
            Math.sin((tick - n.startTick) * 0.036) *
            Math.exp(-(tick - n.startTick) / (n.palmMute ? 38 : 250))
          : 0;
      s.travel +=
        step *
        direction *
        (expressive * (bendTravel(evaluateBendEnvelope(n, tick)) + vibrato) +
          pick * options.intensity +
          pull) *
        s.energy;
    }
    // Adjacent strings yield at contact instead of passing through the finger.
    for (let i = 0; i < count; i++) {
      const s = strings[i]!;
      if (Math.abs(s.travel) < step * 0.72) continue;
      const other = strings[i + Math.sign(s.travel)];
      if (other && !other.note) {
        other.x = s.x;
        other.travel = s.travel - Math.sign(s.travel) * step * 0.72;
      }
    }
    const unconstrained = camera;
    if (!fixed && minX <= maxX) {
      const margin = (w * 0.355) / zoom;
      camera =
        maxX - minX > 2 * margin
          ? (minX + maxX) / 2
          : Math.max(maxX - margin, Math.min(minX + margin, camera));
    }
    c.clearRect(0, 0, w, height);
    c.save();
    c.translate(w * 0.5, height * 0.48);
    c.rotate(angle);
    c.scale(options.left ? -zoom : zoom, zoom);
    c.translate(-camera, -h / 2);
    c.drawImage(board, 0, 0, width, h + 16);
    const nut = wire(capo);
    // Trace one path per string. Reuse it for the shadow, wrap, metal and light.
    for (let i = 0; i < count; i++) {
      const s = strings[i]!;
      const anchor = s.x <= nut ? 0 : nut;
      s.y =
        s.base + calculateStringDisplacement(s.x - anchor, s.x - anchor, bridge - anchor, s.travel);
      c.beginPath();
      c.moveTo(0, s.base);
      c.lineTo(anchor, s.base);
      if (s.travel !== 0 && s.x > anchor) {
        for (let j = 1; j <= 32; j++) {
          const x =
            j <= 16 ? anchor + ((s.x - anchor) * j) / 16 : s.x + ((bridge - s.x) * (j - 16)) / 16;
          const y =
            s.base +
            calculateStringDisplacement(x - anchor, s.x - anchor, bridge - anchor, s.travel);
          c.lineTo(x, y);
          if (x >= width) break;
        }
      } else c.lineTo(width, s.base);
      c.save();
      c.translate(0, 2 + s.gauge * 0.42);
      c.lineWidth = s.gauge + 1.4;
      c.strokeStyle = '#1c0b0044';
      c.stroke();
      c.restore();
      c.strokeStyle = '#2c241e';
      c.lineWidth = s.gauge + 0.65;
      c.stroke();
      c.strokeStyle = s.wound ? '#bea47f' : '#d2d2c9';
      c.lineWidth = s.gauge;
      c.stroke();
      c.save();
      c.translate(0, -s.gauge * 0.21);
      c.lineWidth = Math.max(0.45, s.gauge * 0.27);
      c.strokeStyle = s.wound ? '#ffebc8' : '#fff';
      c.stroke();
      c.restore();
      if (s.wound) {
        c.setLineDash(winding);
        c.lineWidth = s.gauge;
        c.strokeStyle = '#3025158c';
        c.stroke();
        c.setLineDash(solid);
      }
      if (s.note) {
        c.save();
        c.globalAlpha = s.energy * (s.note.palmMute ? 0.57 : 1);
        c.lineWidth = Math.max(1.65, s.gauge * 0.65);
        c.strokeStyle = '#d5ffea';
        c.shadowColor = '#69fdb4';
        c.shadowBlur = 8 * options.glow;
        c.stroke();
        c.restore();
      }
    }
    // Reflections share the exact contact coordinates with the luminous core.
    for (const s of strings) {
      const n = s.note;
      if (!n) continue;
      c.save();
      c.translate(s.x, s.y);
      const shimmer = n.harmonic ? Math.sin((tick - n.startTick) * 0.044) * expressive : 0;
      const size =
        (n.dead ? 0.54 : n.harmonicType > 1 ? 0.79 : 1) + 0.27 * s.pulse + 0.045 * shimmer;
      c.scale(size, size);
      c.globalAlpha = Math.min(
        1,
        s.energy *
          options.glow *
          (n.harmonicType === 1 ? 0.55 : 1) *
          (1 + 0.08 * shimmer + (Math.abs(s.travel) / step) * 0.08),
      );
      const r = radius * 3.8;
      c.fillStyle = glow;
      c.fillRect(-r, -r, r * 2, r * 2);
      c.globalAlpha = s.energy;
      circle(c, 0, 0, radius * 0.78);
      c.fillStyle = n.dead ? '#979385' : n.harmonicType === 1 ? '#e4f6ff88' : '#f4fff8';
      c.fill();
      if (n.harmonic || s.pulse > 0.45) {
        circle(c, 0, 0, radius * (1.28 + 0.18 * shimmer + s.pulse * 0.25));
        c.strokeStyle = n.harmonic ? '#e9f6ffcf' : '#e1ffec98';
        c.lineWidth = 1.1;
        c.stroke();
      }
      c.restore();
    }
    if (options.ghost) {
      const onset = t.notes[win.next]?.startTick;
      for (let i = win.next; i < t.notes.length && t.notes[i]!.startTick === onset; i++) {
        const n = t.notes[i]!;
        if (n.tieFrom !== null) continue;
        circle(c, location(n.fret + capo), (count - n.stringNumber + 0.65) * step, radius);
        c.strokeStyle = 'rgba(220,238,226,.44)';
        c.lineWidth = 1.7;
        c.stroke();
      }
    }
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
    c.restore();
    return (
      (Math.abs(camera - target) > 0.05 && camera === unconstrained) ||
      Math.abs(zoom - targetZoom) > 0.001
    );
  }
  return draw;
}
