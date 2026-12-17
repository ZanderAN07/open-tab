import { TubeChannel } from './ampDsp';
declare const sampleRate: number;
declare class AudioWorkletProcessor {
  readonly port: MessagePort;
}
declare function registerProcessor(name: string, processor: typeof AudioWorkletProcessor): void;
class Amp extends AudioWorkletProcessor {
  private channels = [new TubeChannel(sampleRate), new TubeChannel(sampleRate)];
  private target = 0;
  private drive = 0;
  private gate = 0.0001;
  private smooth = 1 - Math.exp(-1 / (sampleRate * 0.015));
  constructor() {
    super();
    this.port.onmessage = ({ data }: { data: { drive: number; threshold: number } }) => {
      this.target = data.drive;
      this.gate = data.threshold;
    };
  }
  process(inputs: Float32Array[][], outputs: Float32Array[][]) {
    const output = outputs[0]!;
    for (let i = 0; i < output[0]!.length; i++) {
      this.drive += (this.target - this.drive) * this.smooth;
      for (let ch = 0; ch < output.length; ch++) {
        const input = inputs[0]?.[ch] ?? inputs[0]?.[0];
        output[ch]![i] = this.channels[ch]!.process(input?.[i] ?? 0, this.drive, this.gate);
      }
    }
    return true;
  }
}
registerProcessor('opentab-amp', Amp);
