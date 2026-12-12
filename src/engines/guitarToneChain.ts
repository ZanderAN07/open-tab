import type { CabinetIrProfile, GuitarToneConfig, TonePresetId } from '@/types/music';
import { clamp } from '@/utils/musicMath';

export interface TonePresetDefinition {
  id: TonePresetId;
  label: string;
  shortLabel: string;
  description: string;
  config: GuitarToneConfig;
}

export const TONE_PRESETS: ReadonlyArray<TonePresetDefinition> = [
  {
    id: 'bypass',
    label: 'Direct / Bypass',
    shortLabel: 'Direct',
    description: 'Uncolored raw SoundFont signal through protective limiter only',
    config: {
      presetId: 'bypass',
      drive: 0,
      bassDb: 0,
      midDb: 0,
      trebleDb: 0,
      cabEnabled: false,
      cabProfile: 'none',
      reverbMix: 0,
    },
  },
  {
    id: 'studio-clean',
    label: 'Studio Clean',
    shortLabel: 'Studio Clean',
    description: '1×12 clean combo IR smoothing harsh GM fizz with tight studio room air',
    config: {
      presetId: 'studio-clean',
      drive: 12,
      bassDb: 1.0,
      midDb: 0.5,
      trebleDb: 1.5,
      cabEnabled: true,
      cabProfile: '1x12-clean',
      reverbMix: 16,
    },
  },
  {
    id: 'warm-tube',
    label: 'Warm Tube',
    shortLabel: 'Warm Tube',
    description: 'Asymmetric tube warmth, pushed guitar mids, and vintage 2×12 speaker IR',
    config: {
      presetId: 'warm-tube',
      drive: 36,
      bassDb: 1.5,
      midDb: 2.5,
      trebleDb: -1.0,
      cabEnabled: true,
      cabProfile: '2x12-warm',
      reverbMix: 22,
    },
  },
  {
    id: 'rock-cabinet',
    label: 'Rock Cabinet',
    shortLabel: 'Rock Cab',
    description: '4×12 closed-back cabinet IR (5.2 kHz rolloff) with punchy harmonic crunch',
    config: {
      presetId: 'rock-cabinet',
      drive: 58,
      bassDb: 2.5,
      midDb: 1.5,
      trebleDb: 1.0,
      cabEnabled: true,
      cabProfile: '4x12-rock',
      reverbMix: 14,
    },
  },
  {
    id: 'acoustic-room',
    label: 'Acoustic Room',
    shortLabel: 'Acoustic',
    description: 'Natural acoustic body resonance and warm studio concert room reflection',
    config: {
      presetId: 'acoustic-room',
      drive: 0,
      bassDb: 1.0,
      midDb: -0.5,
      trebleDb: 2.0,
      cabEnabled: true,
      cabProfile: 'acoustic-body',
      reverbMix: 30,
    },
  },
];

export function getTonePreset(presetId: TonePresetId): TonePresetDefinition {
  return TONE_PRESETS.find((p) => p.id === presetId) ?? TONE_PRESETS[1]!;
}

export function sanitizeToneConfig(config: GuitarToneConfig): GuitarToneConfig {
  return {
    ...config,
    drive: clamp(Math.round(config.drive), 0, 100),
    bassDb: clamp(Number(config.bassDb.toFixed(1)), -6, 6),
    midDb: clamp(Number(config.midDb.toFixed(1)), -6, 6),
    trebleDb: clamp(Number(config.trebleDb.toFixed(1)), -6, 6),
    reverbMix: clamp(Math.round(config.reverbMix), 0, 100),
  };
}

/**
 * Generates an asymmetric soft-clipping tube transfer curve (2nd + 3rd harmonic warmth).
 * At drive=0 it is linear y=x; higher drive introduces smooth triode compression without harsh clipping.
 */
export function createAsymmetricTubeCurve(drivePercent: number, samples = 1024): Float32Array<ArrayBuffer> {
  const curve = new Float32Array(new ArrayBuffer(samples * 4));
  const d = clamp(drivePercent, 0, 100) / 100;
  const k = 1 + d * 4.5;
  const asym = d * 0.14;
  const norm = Math.tanh(k);

  for (let i = 0; i < samples; i += 1) {
    const x = (i * 2) / (samples - 1) - 1;
    if (d <= 0.001) {
      curve[i] = x;
    } else {
      const biased = x + asym * x * x;
      const shaped = Math.tanh(biased * k) / norm;
      // Blend gently with clean signal so low-gain stays articulated
      curve[i] = clamp(x * (1 - d * 0.65) + shaped * (d * 0.65), -1, 1);
    }
  }
  return curve;
}

/**
 * Synthesizes a realistic, minimum-phase stereo Guitar Cabinet Impulse Response (CC0 original DSP).
 * Models cabinet low-cut (75–95 Hz), closed/open-back enclosure thump (115–160 Hz),
 * speaker cone presence voice, and steep high-frequency speaker rolloff (4.8–6.8 kHz)
 * that eliminates harsh General MIDI SoundFont fizz.
 */
export function createCabinetImpulseBuffer(
  ctx: BaseAudioContext,
  profile: CabinetIrProfile,
): AudioBuffer {
  const sr = ctx.sampleRate || 44100;
  const length = 256;
  const buffer = ctx.createBuffer(2, length, sr);

  if (profile === 'none') {
    buffer.getChannelData(0)[0] = 1;
    buffer.getChannelData(1)[0] = 1;
    return buffer;
  }

  // Cabinet acoustic parameters per speaker profile
  const specs: Record<
    Exclude<CabinetIrProfile, 'none'>,
    {
      hpHz: number;
      lpHz: number;
      resHz: number;
      resGain: number;
      midDipHz: number;
      midDipGain: number;
      presHz: number;
      presGain: number;
      earlyDelayMs: number;
      earlyGain: number;
    }
  > = {
    '1x12-clean': {
      hpHz: 85,
      lpHz: 6200,
      resHz: 135,
      resGain: 0.14,
      midDipHz: 520,
      midDipGain: -0.06,
      presHz: 2600,
      presGain: 0.1,
      earlyDelayMs: 0.55,
      earlyGain: 0.12,
    },
    '2x12-warm': {
      hpHz: 80,
      lpHz: 5100,
      resHz: 145,
      resGain: 0.2,
      midDipHz: 420,
      midDipGain: 0.05,
      presHz: 1950,
      presGain: 0.14,
      earlyDelayMs: 0.72,
      earlyGain: 0.16,
    },
    '4x12-rock': {
      hpHz: 92,
      lpHz: 4800,
      resHz: 122,
      resGain: 0.26,
      midDipHz: 480,
      midDipGain: -0.09,
      presHz: 2350,
      presGain: 0.2,
      earlyDelayMs: 0.85,
      earlyGain: 0.18,
    },
    'acoustic-body': {
      hpHz: 70,
      lpHz: 8800,
      resHz: 108,
      resGain: 0.16,
      midDipHz: 380,
      midDipGain: -0.05,
      presHz: 3400,
      presGain: 0.09,
      earlyDelayMs: 1.15,
      earlyGain: 0.14,
    },
  };

  const spec = specs[profile];

  // Windowed sinc low-pass + high-pass FIR + damped enclosure resonances
  const mid = 32;
  const fcLp = Math.min(0.45, spec.lpHz / sr);
  const fcHp = Math.min(0.1, spec.hpHz / sr);

  for (let ch = 0; ch < 2; ch += 1) {
    const out = buffer.getChannelData(ch);
    // Subtle L/R stereo microphone placement offset (2 samples = ~0.045ms)
    const chOffset = ch === 0 ? 0 : 2;
    let energy = 0;

    for (let n = 0; n < length; n += 1) {
      let val = 0;

      // 1. Windowed-sinc bandpass core (steep speaker cone high-cut + sub-rumble rolloff)
      if (n < 64) {
        const k = n - mid;
        const win = 0.54 - 0.46 * Math.cos((2 * Math.PI * n) / 63);
        const lp = k === 0 ? 2 * fcLp : Math.sin(2 * Math.PI * fcLp * k) / (Math.PI * k);
        const hp = k === 0 ? 1 - 2 * fcHp : -Math.sin(2 * Math.PI * fcHp * k) / (Math.PI * k);
        // Combine LP and HP cleanly around center tap
        val += (lp - (k === 0 ? 2 * fcHp : Math.sin(2 * Math.PI * fcHp * k) / (Math.PI * k))) * win;
        void hp;
      }

      // 2. Damped speaker cabinet enclosure resonance & presence voice
      const t = Math.max(0, n - mid) / sr;
      if (n >= mid) {
        val += spec.resGain * Math.exp(-t * 280) * Math.sin(2 * Math.PI * spec.resHz * t) * 0.12;
        val +=
          spec.midDipGain * Math.exp(-t * 420) * Math.sin(2 * Math.PI * spec.midDipHz * t) * 0.1;
        val +=
          spec.presGain * Math.exp(-t * 650) * Math.sin(2 * Math.PI * spec.presHz * t) * 0.08;
      }

      // 3. Subtle cabinet baffle / close-mic early reflection
      const earlyIdx = mid + Math.round((spec.earlyDelayMs / 1000) * sr) + chOffset;
      if (n === earlyIdx) {
        val += spec.earlyGain * (ch === 0 ? 1 : 0.92);
      }

      out[n] = val;
      energy += val * val;
    }

    // Unity RMS normalization so toggling Cabinet IR never jumps volume
    const rms = Math.sqrt(Math.max(energy, 1e-6));
    const scale = 0.92 / rms;
    for (let n = 0; n < length; n += 1) {
      out[n] = (out[n] ?? 0) * scale;
    }
  }

  return buffer;
}

/**
 * Generates a smooth, deterministic stereo studio room reverb impulse response
 * with early wood-room reflections and high-frequency damped late tail.
 */
export function createStudioRoomImpulseBuffer(
  ctx: BaseAudioContext,
  decaySeconds = 0.65,
): AudioBuffer {
  const sr = ctx.sampleRate || 44100;
  const length = Math.max(1024, Math.round(sr * decaySeconds));
  const buffer = ctx.createBuffer(2, length, sr);

  // Deterministic LCG PRNG for reproducible stereo diffuse field
  let seed = 0x51a7b01d;
  const nextRand = () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return (seed / 0xffffffff) * 2 - 1;
  };

  for (let ch = 0; ch < 2; ch += 1) {
    const out = buffer.getChannelData(ch);
    let lpState = 0;
    for (let i = 0; i < length; i += 1) {
      const t = i / length;
      const env = Math.pow(1 - t, 2.8);
      const noise = nextRand();
      // Progressive low-pass damping so high frequencies decay naturally faster
      const alpha = 0.24 * (1 - t * 0.65);
      lpState += alpha * (noise - lpState);
      out[i] = lpState * env * 0.35;
    }
    // Crisp early room reflections (11ms, 19ms, 29ms, slightly staggered L/R)
    const tapsMs = ch === 0 ? [11.2, 18.7, 28.4] : [12.9, 21.1, 31.3];
    const gains = [0.28, 0.2, 0.14];
    tapsMs.forEach((ms, idx) => {
      const pos = Math.round((ms / 1000) * sr);
      if (pos < length) {
        out[pos] = (out[pos] ?? 0) + (gains[idx] ?? 0.15);
      }
    });
  }

  return buffer;
}

/**
 * Modular, low-latency Web Audio Guitar Tone & Cabinet IR processor.
 *
 * Signal flow:
 *   inputNode
 *     ├── (Bypass path) ── bypassGain ──────────────────────────────────────────┐
 *     └── (Tone path) ── driveGain → WaveShaper → Bass → Mid → Treble           │
 *                          ├── cabDryGain ──────────────────────┐               │
 *                          └── cabConvolver → cabWetGain ───────┴─ reverbSplit  │
 *                                                                 ├─ dry ───────┤
 *                                                                 └─ roomIR ────┤
 *                                                                               ▼
 *                                                                     protectiveLimiter → destination
 */
export class GuitarToneChain {
  readonly context: AudioContext;
  readonly inputNode: GainNode;

  private readonly bypassGain: GainNode;
  private readonly toneSendGain: GainNode;
  private readonly shaper: WaveShaperNode;
  private readonly bassEq: BiquadFilterNode;
  private readonly midEq: BiquadFilterNode;
  private readonly trebleEq: BiquadFilterNode;
  private readonly cabDryGain: GainNode;
  private readonly cabWetGain: GainNode;
  private readonly cabConvolver: ConvolverNode;
  private readonly cabSumGain: GainNode;
  private readonly reverbDryGain: GainNode;
  private readonly reverbWetGain: GainNode;
  private readonly roomConvolver: ConvolverNode;
  private readonly limiter: DynamicsCompressorNode;

  private cabBufferCache = new Map<CabinetIrProfile, AudioBuffer>();
  private currentCabProfile: CabinetIrProfile = 'none';
  private disposed = false;

  constructor(context: AudioContext, initialConfig: GuitarToneConfig) {
    this.context = context;

    this.inputNode = context.createGain();
    this.bypassGain = context.createGain();
    this.toneSendGain = context.createGain();

    this.shaper = context.createWaveShaper();
    this.shaper.oversample = '4x';

    this.bassEq = context.createBiquadFilter();
    this.bassEq.type = 'lowshelf';
    this.bassEq.frequency.value = 115;

    this.midEq = context.createBiquadFilter();
    this.midEq.type = 'peaking';
    this.midEq.frequency.value = 780;
    this.midEq.Q.value = 1.1;

    this.trebleEq = context.createBiquadFilter();
    this.trebleEq.type = 'highshelf';
    this.trebleEq.frequency.value = 3200;

    this.cabDryGain = context.createGain();
    this.cabWetGain = context.createGain();
    this.cabConvolver = context.createConvolver();
    this.cabConvolver.normalize = false;
    this.cabSumGain = context.createGain();

    this.reverbDryGain = context.createGain();
    this.reverbWetGain = context.createGain();
    this.roomConvolver = context.createConvolver();
    this.roomConvolver.normalize = false;
    this.roomConvolver.buffer = createStudioRoomImpulseBuffer(context, 0.65);

    this.limiter = context.createDynamicsCompressor();
    this.limiter.threshold.value = -3;
    this.limiter.knee.value = 6;
    this.limiter.ratio.value = 12;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.08;

    // Wire bypass path
    this.inputNode.connect(this.bypassGain);
    this.bypassGain.connect(this.limiter);

    // Wire processed guitar tone path
    this.inputNode.connect(this.toneSendGain);
    this.toneSendGain.connect(this.shaper);
    this.shaper.connect(this.bassEq);
    this.bassEq.connect(this.midEq);
    this.midEq.connect(this.trebleEq);

    // Parallel cab dry/wet blend for glitch-free toggling
    this.trebleEq.connect(this.cabDryGain);
    this.cabDryGain.connect(this.cabSumGain);

    this.trebleEq.connect(this.cabConvolver);
    this.cabConvolver.connect(this.cabWetGain);
    this.cabWetGain.connect(this.cabSumGain);

    // Parallel studio room reverb
    this.cabSumGain.connect(this.reverbDryGain);
    this.reverbDryGain.connect(this.limiter);

    this.cabSumGain.connect(this.roomConvolver);
    this.roomConvolver.connect(this.reverbWetGain);
    this.reverbWetGain.connect(this.limiter);

    // Final output through protective limiter to AudioContext destination
    this.limiter.connect(context.destination);

    this.applyConfig(initialConfig);
  }

  private getCabBuffer(profile: CabinetIrProfile): AudioBuffer {
    const cached = this.cabBufferCache.get(profile);
    if (cached) return cached;
    const built = createCabinetImpulseBuffer(this.context, profile);
    this.cabBufferCache.set(profile, built);
    return built;
  }

  applyConfig(rawConfig: GuitarToneConfig): void {
    if (this.disposed) return;
    const cfg = sanitizeToneConfig(rawConfig);
    const now = this.context.currentTime;
    const tau = 0.015;

    const isBypass = cfg.presetId === 'bypass';
    this.bypassGain.gain.setTargetAtTime(isBypass ? 1.0 : 0.0, now, tau);
    this.toneSendGain.gain.setTargetAtTime(isBypass ? 0.0 : 1.0, now, tau);

    this.shaper.curve = createAsymmetricTubeCurve(cfg.drive);
    this.bassEq.gain.setTargetAtTime(cfg.bassDb, now, tau);
    this.midEq.gain.setTargetAtTime(cfg.midDb, now, tau);
    this.trebleEq.gain.setTargetAtTime(cfg.trebleDb, now, tau);

    const activeCab = cfg.cabEnabled && cfg.cabProfile !== 'none';
    if (activeCab && this.currentCabProfile !== cfg.cabProfile) {
      this.cabConvolver.buffer = this.getCabBuffer(cfg.cabProfile);
      this.currentCabProfile = cfg.cabProfile;
    }

    // Blend cab IR with a subtle 18% direct clarity feed so multi-instrument tabs (bass/drums) stay punchy
    this.cabWetGain.gain.setTargetAtTime(activeCab ? 0.85 : 0.0, now, tau);
    this.cabDryGain.gain.setTargetAtTime(activeCab ? 0.2 : 1.0, now, tau);

    const wet = (cfg.reverbMix / 100) * 0.55;
    this.reverbWetGain.gain.setTargetAtTime(wet, now, tau);
    this.reverbDryGain.gain.setTargetAtTime(1.0 - wet * 0.22, now, tau);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    const nodes: AudioNode[] = [
      this.inputNode,
      this.bypassGain,
      this.toneSendGain,
      this.shaper,
      this.bassEq,
      this.midEq,
      this.trebleEq,
      this.cabDryGain,
      this.cabWetGain,
      this.cabConvolver,
      this.cabSumGain,
      this.reverbDryGain,
      this.reverbWetGain,
      this.roomConvolver,
      this.limiter,
    ];
    for (const node of nodes) {
      try {
        node.disconnect();
      } catch {
        // Ignore disconnect errors during teardown
      }
    }
    this.cabBufferCache.clear();
  }
}
