import { GuitarAnalyzer } from './guitarDsp';
declare const currentTime: number, sampleRate: number;
declare class AudioWorkletProcessor {
  readonly port: MessagePort;
}
declare function registerProcessor(name: string, processor: typeof AudioWorkletProcessor): void;

class GuitarProcessor extends AudioWorkletProcessor {
  private analyzer = new GuitarAnalyzer();
  private block = new Float32Array(256);
  private used = 0;
  // Low-pass box average to ~16 kHz before YIN. Bounds the work per hop
  // even on 96 kHz interfaces, while retaining >5 harmonics at E6.
  private factor = Math.max(1, Math.floor(sampleRate / 15000));
  private sum = 0;
  private peak = 0;
  private partial = 0;
  private count = 0;
  constructor() {
    super();
    this.port.onmessage = ({ data }: { data: { gateDb: number; expected: number[] } }) => {
      this.analyzer.gateDb = data.gateDb;
      this.analyzer.expected = data.expected;
    };
  }
  process(inputs: Float32Array[][]) {
    const channel = inputs[0]?.[0];
    if (!channel) return true;
    for (let i = 0; i < channel.length; i++) {
      const sample = channel[i]!;
      this.peak = Math.max(this.peak, Math.abs(sample));
      this.sum += sample * sample;
      this.partial += sample;
      if (++this.count < this.factor) continue;
      this.block[this.used++] = this.partial / this.factor;
      this.partial = this.count = 0;
      if (this.used === Math.round(256 / this.factor)) {
        const result = this.analyzer.analyze(
          this.block.subarray(0, this.used),
          sampleRate / this.factor,
          (currentTime + (i + 1) / sampleRate) * 1000,
        );
        result.peak = this.peak;
        result.rms = Math.sqrt(this.sum / (this.used * this.factor));
        this.port.postMessage(result);
        this.sum = this.peak = 0;
        this.used = 0;
      }
    }
    return true;
  }
}
registerProcessor('guitar-analyzer', GuitarProcessor);
