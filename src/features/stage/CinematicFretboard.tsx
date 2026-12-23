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
  return { canvas, density };
}

function createWindingPattern(c: Context) {
  const tile = document.createElement('canvas');
  tile.width = 4;
  tile.height = 2;
  const tc = tile.getContext('2d');
  if (!tc) return '#291d1244';
  tc.fillStyle = '#291d1266';
  tc.fillRect(0, 0, 2, 2);
  return c.createPattern(tile, 'repeat') ?? '#291d1244';
}

export function CinematicFretboard(
  canvas: HTMLCanvasElement,
  t: TrackNoteTimeline,
  track: TrackInfo,
  prefs: UserPreferences,
  vibrato: VibratoSettingsConfig,
  portrait = false,
) {
  const { ctx: c, width: w, height, dpr } = surface(canvas, portrait);
  const count = track.tuningMidi.length,
    capo = track.capo;
  // Leave room for the outer strings and fret labels at both edges.
  const degrees = portrait ? Math.min(11, prefs.stageAngle) : prefs.stageAngle;
  const angle = Math.min(
    (degrees * Math.PI) / 180,
    Math.atan((height * (portrait ? 0.28 : 0.79)) / w),
  );
  const h = Math.min(height * (portrait ? 0.49 : 0.54), w * 0.39, 256),
    step = h / (count + 0.3);
  const length = Math.min(
    4900,
    Math.max(980, Math.min(w * 3.55, height * 7.3 + w * 0.24)) * prefs.stageZoom,
  );
  // Even spacing keeps the same six-fret window at both ends of the neck.
  const pitch = (Math.max(1, w) * prefs.stageZoom) / 5.8;
  const wire = (f: number) => 8 + (portrait ? f * pitch : length * (1 - 2 ** (-f / 12)));
  const location = (f: number) => (f <= 0 ? 8 : (wire(f) + wire(f - 1)) / 2);
  const width = wire(24) + Math.min(460, w * 0.4);
  const { canvas: board, density: boardDensity } = texture(
    width,
    h,
    step,
    dpr,
    wire,
    location,
    prefs.stageWood,
    capo,
  );
  const windingFill = createWindingPattern(c);
  const win = { first: 0, next: 0, last: 0 };
  let camera = NaN;
  const span = portrait ? 0.5 + w / (2 * pitch) : Math.min(5, Math.max(1.5, (w / length) * 7));
  const radius = step * 0.41;
  const glow = c.createRadialGradient(0, 0, 0, 0, 0, radius * 3.8);
  glow.addColorStop(0, 'white');
  glow.addColorStop(0.18, '#f4fff8');
  glow.addColorStop(0.26, '#abffcf');
  glow.addColorStop(0.34, '#73faba9e');
  glow.addColorStop(0.62, '#72ffbd48');
  glow.addColorStop(1, '#50ffae00');
  const active = new Array<TimelineNoteEvent | undefined>(count);
  const cosA = Math.abs(Math.cos(angle));
  const sinA = Math.abs(Math.sin(angle));
  const scaleX = prefs.stageTracking ? 1 : Math.min(1, w / (wire(24) + 22));
  const halfSpan = ((w * cosA + height * sinA) * 0.5) / scaleX + 64;
  const nut = wire(capo);
  const bridge = portrait ? width : length + 8;
  function draw(tick: number, dt: number, speed: number, playing: boolean) {
    updateWindow(win, t, tick, speed);
    const target = prefs.stageTracking
      ? location(cameraTarget(t, win, tick, capo, span))
      : wire(24) / 2;
    camera =
      Number.isNaN(camera) || prefs.stageReduced || !playing ? target : glide(camera, target, dt);
    const visLeft = Math.max(0, camera - halfSpan);
    const visRight = Math.min(bridge, camera + halfSpan);
    c.clearRect(0, 0, w, height);
    c.save();
    c.translate(w * 0.5, height * (portrait ? 0.44 : 0.48));
    c.rotate(angle);
    if (prefs.fretboardLeftHanded) c.scale(-1, 1);
    if (scaleX < 1) c.scale(scaleX, 1);
    c.translate(-camera, -h / 2);
    const sx = Math.floor(Math.max(0, visLeft) * boardDensity);
    const sxEnd = Math.min(board.width, Math.ceil(Math.min(width, visRight) * boardDensity));
    const sw = sxEnd - sx;
    if (sw > 0) {
      c.drawImage(board, sx, 0, sw, board.height, sx / boardDensity, 0, sw / boardDensity, h + 16);
    }
    if (prefs.stageNumbers) {
      c.fillStyle = '#bab6a9';
      c.font = '500 ' + Math.min(15, step * 0.65) + 'px system-ui';
      c.textAlign = 'center';
      for (const f of dots) {
        const fx = location(f);
        if (fx < visLeft - 32 || fx > visRight + 32) continue;
        const labelY = portrait ? 25 : 34;
        // A partially visible fret at the edge should not show half a number.
        if (portrait) {
          const dx = (fx - camera) * scaleX * (prefs.fretboardLeftHanded ? -1 : 1);
          if (Math.abs(dx * cosA - (h / 2 + labelY) * sinA) > w / 2 - 11) continue;
        }
        c.save();
        c.translate(fx, h + labelY);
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
      if (tick < n.endTick || (n.letRing && now - n.endMs < 250))
        active[count - n.stringNumber] = n;
    }
    for (let i = 0; i < count; i++) {
      const n = active[i],
        y = (i + 0.65) * step;
      const r = (count <= 5 ? 1 : 0.65) + 1.65 * (i / (count - 1)) ** 1.7;
      const x = n ? location(evaluateSlidePosition(n, tick) + capo) : width / 2;
      const age = n ? now - n.startMs : 0;
      const pull = n ? expression(n, tick, prefs, vibrato) * step * (i < count / 2 ? 1 : -1) : 0;
      const center = y + pull;
      const bent = Math.abs(pull) >= 0.05;
      // Clip string geometry to the visible viewport band; unbent strings use
      // a single straight segment instead of a full-scale 4,900px cubic curve.
      c.beginPath();
      if (!bent) {
        c.moveTo(visLeft, y);
        c.lineTo(visRight, y);
      } else {
        const reach = Math.max(step * 7, Math.min(x - nut, step * 12));
        const leftSpan = Math.min(x - nut, reach);
        const leftAnchor = Math.max(nut, x - leftSpan);
        const rightAnchor = Math.min(bridge, x + reach);
        if (visRight <= leftAnchor || visLeft >= rightAnchor) {
          c.moveTo(visLeft, y);
          c.lineTo(visRight, y);
        } else {
          if (visLeft < leftAnchor) {
            c.moveTo(visLeft, y);
            c.lineTo(leftAnchor, y);
          } else {
            c.moveTo(leftAnchor, y);
          }
          c.bezierCurveTo(leftAnchor, y, x - leftSpan * 0.1, center, x, center);
          c.bezierCurveTo(x + reach * 0.1, center, rightAnchor, y, rightAnchor, y);
          if (visRight > rightAnchor) {
            c.lineTo(visRight, y);
          }
        }
      }
      // Fast offset drop-shadow stroke (avoids per-frame Gaussian shadowBlur)
      c.save();
      c.translate(0, 3);
      c.strokeStyle = '#14090066';
      c.lineWidth = r * 2 + 2.2;
      c.stroke();
      c.restore();
      c.strokeStyle = '#28221d';
      c.lineWidth = 2 * r + 0.65;
      c.stroke();
      c.strokeStyle = i >= count - 3 ? '#ddbe93' : '#e5e3d9';
      c.lineWidth = r * 1.44;
      c.stroke();
      if (i >= count - 3) {
        c.strokeStyle = windingFill;
        c.stroke();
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
      // Layered translucent halo replaces expensive per-string shadowBlur
      if (prefs.stageGlow > 0) {
        c.globalAlpha = decay * Math.min(1, prefs.stageGlow) * 0.24;
        c.strokeStyle = '#61ffb6';
        c.lineWidth = 4.5 + 5.5 * prefs.stageGlow;
        c.stroke();
      }
      c.globalAlpha = decay;
      c.strokeStyle = '#cbffe5';
      c.lineWidth = 1.8;
      c.stroke();
      c.translate(x, center);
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
        circle(
          c,
          location(n.fret + capo),
          (count - n.stringNumber + 0.65) * step,
          radius * (1.18 + pulse),
        );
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
