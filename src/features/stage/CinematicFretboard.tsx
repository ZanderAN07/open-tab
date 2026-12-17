import { feedback } from '@/features/live/session';
import type { UserPreferences } from '@/types/settings';
import { expression } from './expression';
import { contactPulse, evaluateSlidePosition } from './physics';
import type {
  TimelineNoteEvent,
  TrackInfo,
  TrackNoteTimeline,
  VibratoSettingsConfig,
} from '@/types/music';
import { cameraTarget, glide, surface, updateWindow } from './motion';

const woods = {
  maple: ['#916039', '#e3b577', '#d6a365', '#a46938', '#281b14'],
  rosewood: ['#281812', '#734832', '#513225', '#281713', '#e6deca'],
  ebony: ['#141414', '#383634', '#262522', '#11100f', '#c7c6b9'],
} as const;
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

  wire: (f: number) => number,
  location: (f: number) => number,
  wood: UserPreferences['stageWood'],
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
      ? gradient(c, x - r, 0, 2 * r, 0, '#453d36', '#bebcb3', '#fffef3', '#a7a398', '#5a5650', '#27231e')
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
  prefs: UserPreferences,
  vibrato: VibratoSettingsConfig,
) {
  const { ctx: c, width: w, height, dpr } = surface(canvas);
  const count = track.tuningMidi.length,
    capo = track.capo;
  // Give portrait framing a steeper diagonal. Preserve the visible playing
  // area in shallow practice windows.
  const angle = Math.min((prefs.stageAngle * Math.PI) / 180, Math.atan((height * 0.79) / w));
  const h = Math.min(height * 0.54, w * 0.39, 256),
    step = h / (count + 0.3);
  const length = Math.min(
    4900,
    Math.max(980, Math.min(w * 3.55, height * 7.3 + w * 0.24)) * prefs.stageZoom,
  );
  const wire = (f: number) => 8 + length * (1 - 2 ** (-f / 12));
  const location = (f: number) => (f <= 0 ? 8 : (wire(f) + wire(f - 1)) / 2);
  const width = wire(24) + Math.min(460, w * 0.4);
  const board = texture(width, h, step, dpr, wire, location, prefs.stageWood, capo);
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
  const active = new Array<TimelineNoteEvent | undefined>(count);
  const winding = [0.55, 1.1],
    solid: number[] = [];
  function draw(tick: number, dt: number, speed: number, playing: boolean) {
    updateWindow(win, t, tick, speed);
    const target = prefs.stageTracking ? location(cameraTarget(t, win, tick, capo, span)) : wire(24) / 2;
    camera = Number.isNaN(camera) || prefs.stageReduced || !playing ? target : glide(camera, target, dt);
    c.clearRect(0, 0, w, height);
    c.save();
    c.translate(w * 0.5, height * 0.48);
    c.rotate(angle);
    if (prefs.fretboardLeftHanded) c.scale(-1, 1);
    if (!prefs.stageTracking) c.scale(Math.min(1, w / (wire(24) + 22)), 1);
    c.translate(-camera, -h / 2);
    c.drawImage(board, 0, 0, width, h + 16);
    if (prefs.stageNumbers) {
      c.fillStyle = '#bab6a9';
      c.font = '500 ' + Math.min(15, step * 0.65) + 'px system-ui';
      c.textAlign = 'center';
      for (const f of dots) {
        c.save();
        c.translate(location(f), h + 34);
        if (prefs.fretboardLeftHanded) c.scale(-1, 1);
        c.rotate(-angle);
        c.fillText(String(f), 0, 0);
        c.restore();
      }
    }
    active.fill(undefined);
    const now = t.timeAt(tick);
    for (let i = win.first; i < win.next; i++) {
      const n = t.notes[i]!;
      if (tick < n.endTick || (n.letRing && now - n.endMs < 250)) active[count - n.stringNumber] = n;
    }
    for (let i = 0; i < count; i++) {
      const n = active[i],
        y = (i + 0.65) * step;
      const r = (count <= 5 ? 1 : 0.65) + 1.65 * (i / (count - 1)) ** 1.7;
      const x = n ? location(evaluateSlidePosition(n, tick) + capo) : width / 2;
      const age = n ? now - n.startMs : 0;
      const pull = n ? expression(n, tick, prefs, vibrato) * step * (i < count / 2 ? 1 : -1) : 0;
      const center = y + pull;
      // Both cubic halves meet horizontally under the finger. The far
      // anchor lies at the scale length, beyond the cropped fingerboard.
      const nut = wire(capo),
        bridge = length + 8;
      const reach = Math.max(step * 7, Math.min(x - nut, step * 12));
      c.beginPath();
      c.moveTo(0, y);
      c.lineTo(nut, y);
      c.bezierCurveTo(
        x - Math.min(x - nut, reach),
        y,
        x - Math.min(x - nut, reach) * 0.1,
        center,
        x,
        center,
      );
      c.bezierCurveTo(x + reach * 0.1, center, x + reach, y, bridge, y);
      c.save();
      c.shadowOffsetY = 3 * dpr;
      c.shadowColor = '#14090099';
      c.shadowBlur = 2 * dpr;
      c.strokeStyle = '#12090380';
      c.lineWidth = r * 2 + 1;
      c.stroke();
      c.restore();
      c.strokeStyle = '#28221d';
      c.lineWidth = 2 * r + 0.65;
      c.stroke();
      c.strokeStyle = i >= count - 3 ? '#ddbe93' : '#e5e3d9';
      c.lineWidth = r * 1.44;
      c.stroke();
      if (i >= count - 3) {
        c.strokeStyle = '#291d1266';
        c.setLineDash(winding);
        c.stroke();
        c.setLineDash(solid);
      }
      c.strokeStyle = '#fff9debf';
      c.lineWidth = 0.56;
      c.stroke();
      if (!n) continue;
      const attack = prefs.stageReduced ? 0 : contactPulse(n, tick);
      const decay =
        n.dead || n.palmMute
          ? Math.max(0.16, 1 - age / 150)
          : Math.max(0, 1 - Math.max(0, now - n.endMs) / 250);
      c.save();
      c.globalAlpha = decay;
      c.shadowBlur = 9 * prefs.stageGlow;
      c.shadowColor = '#61ffb6';
      c.strokeStyle = '#cbffe5';
      c.lineWidth = 1.8;
      c.stroke();
      c.translate(x, center);
      c.shadowBlur = 0;
      const size = 1 + attack;
      c.scale(size, size);
      if (prefs.stageGlow) {
        c.globalAlpha = decay * Math.min(1, prefs.stageGlow);
        const extent = radius * 3.8;
        c.fillStyle = glow;
        c.fillRect(-extent, -extent, 2 * extent, 2 * extent);
      }
      c.globalAlpha = decay;
      circle(c, 0, 0, radius * 0.76);
      c.fillStyle = '#f4fff8';
      c.fill();
      if (n.harmonic) {
        circle(c, 0, 0, radius * (1.3 + n.harmonicType * 0.14));
        c.stroke();
      }
      if (n.dead) {
        c.strokeStyle = '#20251d';
        c.beginPath();
        c.moveTo(-4, -4);
        c.lineTo(4, 4);
        c.moveTo(4, -4);
        c.lineTo(-4, 4);
        c.stroke();
      }
      c.restore();
    }
    if (prefs.stageGhost)
      for (let i = win.next; i < t.notes.length; i++) {
        const n = t.notes[i]!;
        if (n.startTick !== t.notes[win.next]!.startTick) break;
        circle(c, location(n.fret + capo), (count - n.stringNumber + 0.65) * step, radius);
        c.strokeStyle = '#dcfce690';
        c.lineWidth = 1.7;
        c.stroke();
      }
    if (feedback.waiting && feedback.target) {
      const pulse = prefs.stageReduced ? 0 : Math.sin(performance.now() / 160) * 0.13;
      for (const n of feedback.target.notes) {
        circle(c, location(n.fret + capo), (count - n.stringNumber + 0.65) * step, radius * (1.18 + pulse));
        c.strokeStyle = '#ffd78b';
        c.lineWidth = 2.5;
        c.stroke();
      }
    }
    c.restore();
    return Math.abs(camera - target) > 0.05;
  }
  return draw;
}
