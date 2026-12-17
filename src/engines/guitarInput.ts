import { GuitarToneChain, getTonePreset } from './guitarToneChain';
import type { TonePresetId } from '@/types/music';
import url from './guitar-analyzer.worklet.ts?worker&url';
import type { AnalysisFrame } from './guitarDsp';
export { verifyExpectedChord, PickDetector, GuitarAnalyzer } from './guitarDsp';
export type { AnalysisFrame };
export interface CaptureOptions {
  deviceId: string;
  channel: '1' | '2' | 'mix';
  gainDb: number;
  gateDb: number;
}
export class GuitarInput {
  private context: AudioContext;
  private stream?: MediaStream;
  private worklet?: AudioWorkletNode;
  private gain?: GainNode;
  private closed = false;
  private monitor?: { amp: GuitarToneChain; bus: GainNode };
  private gateDb = -52;

  setMonitor(enabled: boolean, preset: TonePresetId) {
    const ctx = this.context;
    if (!this.gain || this.closed) return;
    if (!enabled) {
      const old = this.monitor;
      this.monitor = undefined;
      if (old) {
        old.bus.gain.setTargetAtTime(0, ctx.currentTime, 0.005);
        const source = this.gain;
        setTimeout(() => {
          source.disconnect(old.amp.inputNode);
          old.amp.dispose();
          old.bus.disconnect();
        }, 60);
      }
      return;
    }
    const cfg = getTonePreset(preset).config;
    if (this.monitor) {
      this.monitor.amp.applyConfig(cfg);
      return;
    }
    const bus = ctx.createGain();
    bus.gain.value = 0;
    bus.connect(ctx.destination);
    const amp = new GuitarToneChain(ctx, cfg, bus);
    this.monitor = { amp, bus };
    // Gate follows the dry input setting, corrected for the amp's input trim.
    amp.setGate(this.gateDb - 4);
    this.gain.connect(amp.inputNode);
    bus.gain.setTargetAtTime(0.35, ctx.currentTime, 0.015);
  }

  constructor() {
    this.context = new AudioContext({ latencyHint: 'interactive' });
  }
  get now() {
    return this.context.currentTime * 1000;
  }
  async open(options: CaptureOptions, frame: (data: AnalysisFrame) => void, failed: () => void) {
    const ctx = this.context;
    await ctx.resume();
    await ctx.audioWorklet.addModule(url);
    if (this.closed) return;
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: {
        echoCancellation: false,
        noiseSuppression: false,
        autoGainControl: false,
        channelCount: { ideal: 2 },
        ...(options.deviceId ? { deviceId: { exact: options.deviceId } } : {}),
      },
    });
    if (this.closed) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    this.stream = stream;
    stream.getAudioTracks()[0]!.onended = failed;
    const source = ctx.createMediaStreamSource(stream);
    const splitter = ctx.createChannelSplitter(2);
    const gain = ctx.createGain();
    this.gain = gain;
    if (options.channel === 'mix') {
      gain.channelCountMode = 'explicit';
      gain.channelCount = 1;
      source.connect(gain);
    } else {
      source.connect(splitter);
      splitter.connect(gain, Number(options.channel) - 1);
    }
    const node = new AudioWorkletNode(ctx, 'guitar-analyzer', {
      numberOfInputs: 1,
      numberOfOutputs: 1,
      outputChannelCount: [1],
    });
    this.worklet = node;

    node.onprocessorerror = failed;
    // The processor writes no audio. Keep a silent output for browsers that cull unconnected graphs.
    gain.connect(node).connect(ctx.destination);
    this.configure(options, []);
    // Some devices report a running context while its audio clock is stalled.
    // Even digital silence must produce frames before we can show "Listening".
    await new Promise<void>((resolve, reject) => {
      const timeout = setTimeout(() => reject(new Error('No audio frames')), 3000);
      node.port.onmessage = (event: MessageEvent<AnalysisFrame>) => {
        clearTimeout(timeout);
        node.port.onmessage = (next: MessageEvent<AnalysisFrame>) => frame(next.data);
        frame(event.data);
        resolve();
      };
    });
  }
  configure(options: CaptureOptions, expected: number[]) {
    this.gateDb = options.gateDb;
    this.monitor?.amp.setGate(this.gateDb - 4);
    if (this.gain) this.gain.gain.value = 10 ** (options.gainDb / 20);
    this.worklet?.port.postMessage({ expected, gateDb: options.gateDb });
  }
  clicks() {
    const ctx = this.context;
    return [1, 2, 3, 4].map((i) => {
      const time = ctx.currentTime + i * 0.8;
      const oscillator = ctx.createOscillator(),
        volume = ctx.createGain();
      oscillator.frequency.value = 950;
      volume.gain.setValueAtTime(0.15, time);
      volume.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
      oscillator.connect(volume).connect(ctx.destination);
      oscillator.start(time);
      oscillator.stop(time + 0.05);
      return time * 1000;
    });
  }
  close() {
    this.closed = true;
    this.monitor?.amp.dispose();
    this.monitor?.bus.disconnect();
    this.monitor = undefined;
    if (this.worklet) {
      this.worklet.port.close();
      this.worklet.disconnect();
    }
    this.stream?.getTracks().forEach((t) => t.stop());
    void this.context.close();
  }
}
