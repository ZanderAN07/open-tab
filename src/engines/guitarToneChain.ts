import ampUrl from './amp-shaper.worklet.ts?worker&url';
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
    shortLabel: 'Clean',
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
    shortLabel: 'Warm',
    description: 'Asymmetric tube warmth, pushed guitar mids, and vintage 2×12 speaker IR',
    config: {
      presetId: 'warm-tube',
      drive: 36,
      presenceDb: -1,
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
    shortLabel: 'Crunch',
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
    id: 'lead',
    label: 'Sustaining Lead',
    shortLabel: 'Lead',
    description: 'Focused upper mids, compressed sustain and a dark single echo',
    config: {
      presetId: 'lead',
      drive: 68,
      presenceDb: 1.5,
      bassDb: -1.5,
      midDb: 3,
      trebleDb: -1,
      cabEnabled: true,
      cabProfile: '4x12-rock',
      reverbMix: 19,
      delayMix: 19,
      delayMs: 285,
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
    presenceDb: clamp(config.presenceDb ?? 0, -6, 6),
    delayMix: clamp(Math.round(config.delayMix ?? 0), 0, 45),
    delayMs: clamp(Math.round(config.delayMs ?? 250), 60, 600),
    reverbMix: clamp(Math.round(config.reverbMix), 0, 100),
  };
}

/**
 * Generates an asymmetric soft-clipping tube transfer curve (2nd + 3rd harmonic warmth).
 * At drive=0 it is linear y=x; higher drive introduces smooth triode compression without harsh clipping.
 */
export function createAsymmetricTubeCurve(
  drivePercent: number,
  samples = 1024,
): Float32Array<ArrayBuffer> {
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
        val += spec.presGain * Math.exp(-t * 650) * Math.sin(2 * Math.PI * spec.presHz * t) * 0.08;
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
    // Bound late energy independently of device sample rate and room length.
    const energy = out.reduce((sum, v) => sum + v * v, 0);
    const scale = 0.68 / Math.sqrt(energy);
    for (let i = 0; i < length; i++) out[i] = out[i]! * scale;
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
 *     └── (Tone path) ── driveGain → Tube / WaveShaper → Bass → Mid → Treble           │
 *                          ├── cabDryGain ──────────────────────┐               │
 *                          └── cabConvolver → cabWetGain ───────┴─ reverbSplit  │
 *                                                                 ├─ dry ───────┤
 *                                                                 └─ roomIR ────┤
 *                                                                               ▼
 *                                                                     protectiveLimiter → destination
 */
export class GuitarToneChain {
  readonly ready: Promise<boolean>;
  private amp?: AudioWorkletNode;
  private nativeGain: GainNode;
  private ampGain: GainNode;
  private presence: BiquadFilterNode;
  private drive = 0;
  private threshold = 0.0001;
  private trim: GainNode;
  private static modules = new WeakMap<BaseAudioContext, Promise<void>>();
  readonly context: BaseAudioContext;
  readonly inputNode: GainNode;

  private readonly bypassGain: GainNode;
  private readonly toneSendGain: GainNode;
  private readonly shaper: WaveShaperNode;
  private readonly bassEq: BiquadFilterNode;
  private readonly midEq: BiquadFilterNode;
  private readonly trebleEq: BiquadFilterNode;
  private readonly dryAlignment: DelayNode;
  private readonly cabDryGain: GainNode;
  private readonly cabWetGain: GainNode;
  private readonly cabConvolver: ConvolverNode;
  private readonly cabSumGain: GainNode;
  private readonly reverbDryGain: GainNode;
  private readonly reverbWetGain: GainNode;
  private readonly roomConvolver: ConvolverNode;
  private readonly echo: DelayNode;
  private readonly echoFilter: BiquadFilterNode;
  private readonly echoReturn: GainNode;
  private readonly ceiling: WaveShaperNode;
  private readonly limiter: DynamicsCompressorNode;

  private cabBufferCache = new Map<CabinetIrProfile, AudioBuffer>();
  private currentCabProfile: CabinetIrProfile = 'none';
  private roomBufferLoaded = false;
  private edgeConnected = new Map<string, boolean>();
  private disconnectTimers = new Map<string, ReturnType<typeof setTimeout>>();
  private disposed = false;

  constructor(
    context: BaseAudioContext,
    initialConfig: GuitarToneConfig,
    destination: AudioNode = context.destination,
  ) {
    this.context = context;

    this.trim = context.createGain();
    this.nativeGain = context.createGain();
    this.ampGain = context.createGain();
    this.ampGain.gain.value = 0;
    this.presence = context.createBiquadFilter();
    this.presence.type = 'peaking';
    this.presence.frequency.value = 3800;
    this.presence.Q.value = 0.82;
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

    this.dryAlignment = context.createDelay(0.01);
    this.dryAlignment.delayTime.value = 32 / context.sampleRate;
    this.cabDryGain = context.createGain();
    this.cabWetGain = context.createGain();
    this.cabConvolver = context.createConvolver();
    this.cabConvolver.normalize = false;
    this.cabSumGain = context.createGain();

    this.reverbDryGain = context.createGain();
    this.reverbWetGain = context.createGain();
    this.roomConvolver = context.createConvolver();
    this.roomConvolver.normalize = false;

    this.echo = context.createDelay(0.65);
    this.echoFilter = context.createBiquadFilter();
    this.echoFilter.frequency.value = 3100;
    this.echoReturn = context.createGain();
    this.echoReturn.gain.value = 0;
    this.limiter = context.createDynamicsCompressor();
    this.limiter.threshold.value = -10;
    this.limiter.knee.value = 8;
    this.limiter.ratio.value = 4;
    this.limiter.attack.value = 0.002;
    this.limiter.release.value = 0.14;

    // Wire bypass path
    this.inputNode.connect(this.trim).connect(this.bypassGain);
    this.bypassGain.connect(this.limiter);

    // Wire processed guitar tone path (optional heavy branches connect on demand)
    this.trim.connect(this.toneSendGain);
    this.edgeConnected.set('tone', true);
    this.toneSendGain.connect(this.shaper);
    this.edgeConnected.set('shaper', true);
    this.shaper.connect(this.nativeGain).connect(this.bassEq);
    this.ampGain.connect(this.bassEq);
    this.bassEq.connect(this.midEq);
    this.midEq.connect(this.trebleEq);

    // Parallel cab dry/wet blend for glitch-free toggling
    this.trebleEq.connect(this.presence).connect(this.dryAlignment).connect(this.cabDryGain);
    this.cabDryGain.connect(this.cabSumGain);

    this.cabConvolver.connect(this.cabWetGain);
    this.cabWetGain.connect(this.cabSumGain);
    this.edgeConnected.set('cab', false);

    // Parallel studio room reverb (connected only when reverbMix > 0)
    this.cabSumGain.connect(this.reverbDryGain);
    this.reverbDryGain.connect(this.limiter);

    this.roomConvolver.connect(this.reverbWetGain);
    this.reverbWetGain.connect(this.limiter);
    this.edgeConnected.set('reverb', false);

    // Echo branch (connected only when delayMix > 0)
    this.echo.connect(this.echoFilter).connect(this.echoReturn).connect(this.limiter);
    this.edgeConnected.set('echo', false);

    // Web Audio's compressor can pass peaks above 0 dBFS. Keep the last
    // stage linear below the knee and round only the largest transients.
    this.ceiling = context.createWaveShaper();
    this.ceiling.curve = Float32Array.from({ length: 4097 }, (_, i) => {
      const x = i / 2048 - 1;
      return Math.abs(x) <= 0.58
        ? x
        : Math.sign(x) * (0.58 + 0.28 * Math.tanh((Math.abs(x) - 0.58) / 0.28));
    });
    this.limiter.connect(this.ceiling).connect(destination);
    this.bypassGain.gain.value = 0;
    this.cabDryGain.gain.value = 0;
    this.reverbWetGain.gain.value = 0;

    this.applyConfig(initialConfig);
    this.ready = this.loadAmp();
  }
  private setEdge(key: string, source: AudioNode, target: AudioNode, enabled: boolean) {
    const pending = this.disconnectTimers.get(key);
    if (pending !== undefined) {
      clearTimeout(pending);
      this.disconnectTimers.delete(key);
    }
    const connected = this.edgeConnected.get(key) ?? false;
    if (enabled) {
      if (!connected) {
        source.connect(target);
        this.edgeConnected.set(key, true);
      }
      return;
    }
    if (!connected) return;
    // Disconnect after the 15ms gain ramp settles so unused DSP nodes stop burning audio-thread CPU.
    const timer = setTimeout(() => {
      this.disconnectTimers.delete(key);
      if (this.disposed || !this.edgeConnected.get(key)) return;
      try {
        source.disconnect(target);
      } catch {
        // Ignore if already disconnected
      }
      this.edgeConnected.set(key, false);
    }, 90);
    this.disconnectTimers.set(key, timer);
  }
  setTrim(db: number) {
    this.trim.gain.setTargetAtTime(10 ** (db / 20), this.context.currentTime, 0.015);
  }
  setGate(db: number) {
    this.threshold = 10 ** (db / 20);
    this.sendDrive();
  }
  private sendDrive() {
    this.amp?.port.postMessage({ drive: this.drive / 100, threshold: this.threshold });
  }
  private async loadAmp() {
    const ctx = this.context;
    try {
      if (!ctx.audioWorklet) return false;
      let loading = GuitarToneChain.modules.get(ctx);
      if (!loading) {
        loading = ctx.audioWorklet.addModule(ampUrl);
        GuitarToneChain.modules.set(ctx, loading);
      }
      await loading;
      if (this.disposed) return false;
      const amp = new AudioWorkletNode(ctx, 'opentab-amp', { outputChannelCount: [2] });
      this.amp = amp;
      this.sendDrive();
      this.toneSendGain.connect(amp).connect(this.ampGain);
      amp.onprocessorerror = () => {
        if (this.disposed) return;
        this.setEdge('shaper', this.toneSendGain, this.shaper, true);
        this.nativeGain.gain.setTargetAtTime(1, ctx.currentTime, 0.015);
        this.ampGain.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      };
      this.nativeGain.gain.setTargetAtTime(0, ctx.currentTime, 0.015);
      this.ampGain.gain.setTargetAtTime(1, ctx.currentTime, 0.015);
      // Disconnect the fallback 4x WaveShaper once the Worklet takes over so both don't run in parallel.
      this.setEdge('shaper', this.toneSendGain, this.shaper, false);
      return true;
    } catch {
      return false;
    }
  }

  private getCabBuffer(profile: CabinetIrProfile): AudioBuffer {
    const cached = this.cabBufferCache.get(profile);
    if (cached) return cached;
    const built = createCabinetImpulseBuffer(this.context, profile);
    this.cabBufferCache.set(profile, built);
    return built;
  }

  applyConfig(rawConfig: GuitarToneConfig, ensemble = false): void {
    if (this.disposed) return;
    const cfg = sanitizeToneConfig(rawConfig);
    const now = this.context.currentTime;
    const tau = 0.015;

    // alphaTab returns a single stereo bus. Most coloration lives in the
    // instrument zones. Reduce drive and room on a full arrangement.
    const drive = cfg.drive * (ensemble ? 0.46 : 1);
    const amount = ensemble ? 0.55 : 1;
    this.inputNode.gain.setTargetAtTime(0.65, now, tau);
    this.limiter.threshold.setTargetAtTime(cfg.presetId === 'lead' ? -13 : -10, now, tau);
    const echoGain = (cfg.delayMix ?? 0) * 0.01 * amount;
    this.echo.delayTime.setTargetAtTime((cfg.delayMs ?? 250) / 1000, now, tau);
    this.echoReturn.gain.setTargetAtTime(echoGain, now, tau);
    const isBypass = cfg.presetId === 'bypass';
    this.setEdge('tone', this.trim, this.toneSendGain, !isBypass);
    this.bypassGain.gain.setTargetAtTime(isBypass ? 1.0 : 0.0, now, tau);
    this.toneSendGain.gain.setTargetAtTime(isBypass ? 0 : 1 / (1 + 0.00023 * drive ** 2), now, tau);

    if (drive !== this.drive || !this.shaper.curve)
      this.shaper.curve = createAsymmetricTubeCurve(drive);
    this.drive = drive;
    this.sendDrive();
    // Loading by the shelf controls deepens and shifts the mid notch.
    const load = (cfg.bassDb + cfg.trebleDb) / 12;
    this.midEq.frequency.setTargetAtTime(740 + 22 * (cfg.trebleDb - cfg.bassDb), now, tau);
    this.midEq.Q.setTargetAtTime(0.8 + 0.25 * load, now, tau);
    this.presence.gain.setTargetAtTime((cfg.presenceDb ?? 0) * amount, now, tau);
    this.bassEq.gain.setTargetAtTime(cfg.bassDb * amount, now, tau);
    this.midEq.gain.setTargetAtTime((cfg.midDb - 1.8 * load) * amount, now, tau);
    this.trebleEq.gain.setTargetAtTime(cfg.trebleDb * amount, now, tau);

    const activeCab = !isBypass && cfg.cabEnabled && cfg.cabProfile !== 'none';
    if (activeCab && this.currentCabProfile !== cfg.cabProfile) {
      this.cabConvolver.buffer = this.getCabBuffer(cfg.cabProfile);
      this.currentCabProfile = cfg.cabProfile;
    }
    this.setEdge('cab', this.presence, this.cabConvolver, activeCab);

    // Compensate the cabinet passband gain and preserve transient detail.
    this.cabWetGain.gain.setTargetAtTime(activeCab ? 0.42 * amount : 0, now, tau);
    this.cabDryGain.gain.setTargetAtTime(activeCab ? 1 - 0.8 * amount : 1, now, tau);

    const wet = isBypass ? 0 : (cfg.reverbMix / 100) * amount;
    const activeReverb = wet > 0.0005;
    if (activeReverb && !this.roomBufferLoaded) {
      this.roomConvolver.buffer = createStudioRoomImpulseBuffer(this.context, 0.65);
      this.roomBufferLoaded = true;
    }
    this.setEdge('reverb', this.cabSumGain, this.roomConvolver, activeReverb);
    this.setEdge('echo', this.cabSumGain, this.echo, !isBypass && echoGain > 0.0005);
    this.reverbWetGain.gain.setTargetAtTime(wet, now, tau);
    this.reverbDryGain.gain.setTargetAtTime(1.0 - wet * 0.22, now, tau);
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;
    for (const timer of this.disconnectTimers.values()) clearTimeout(timer);
    this.disconnectTimers.clear();
    this.edgeConnected.clear();
    this.amp?.port.close();
    const nodes: AudioNode[] = [
      this.inputNode,
      this.trim,
      this.presence,
      this.nativeGain,
      this.ampGain,
      ...(this.amp ? [this.amp] : []),
      this.bypassGain,
      this.toneSendGain,
      this.shaper,
      this.bassEq,
      this.midEq,
      this.trebleEq,
      this.dryAlignment,
      this.cabDryGain,
      this.cabWetGain,
      this.cabConvolver,
      this.cabSumGain,
      this.reverbDryGain,
      this.reverbWetGain,
      this.roomConvolver,
      this.echo,
      this.echoFilter,
      this.echoReturn,
      this.ceiling,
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
