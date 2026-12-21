// Four interpolation phases and a matching decimation filter. Blackman
// windowed sinc at 0.45 of the base sample rate, unity DC gain.
const rawTaps = Float64Array.from({ length: 65 }, (_, i) => {
  const n = i - 32,
    x = (Math.PI * i) / 32;
  return (
    (n === 0 ? 0.225 : Math.sin(0.225 * Math.PI * n) / (Math.PI * n)) *
    (0.42 - 0.5 * Math.cos(x) + 0.08 * Math.cos(2 * x))
  );
});
const sum = rawTaps.reduce((a, b) => a + b, 0);
const taps = Float32Array.from(rawTaps, (v) => v / sum);
const centerTap = taps[32]!;

export class TubeChannel {
  private input = new Float32Array(32);
  private shaped = new Float32Array(128);
  private pos = 0;
  private highPos = 0;
  private previous = 0;
  private dc = 0;
  private sag = 0;
  private envelope = 0;
  private gain = 0;
  private readonly pole: number;
  private readonly release: number;
  private readonly attack: number;
  private readonly decay: number;
  constructor(rate: number) {
    this.pole = Math.exp((-2 * Math.PI * 18) / rate);
    this.release = Math.exp(-1 / (rate * 0.04));
    this.attack = 1 - Math.exp(-1 / (rate * 0.0025));
    this.decay = 1 - Math.exp(-1 / (rate * 0.018));
  }
  process(sample: number, drive: number, threshold: number) {
    const x = Number.isFinite(sample) ? Math.max(-4, Math.min(4, sample)) : 0;
    this.envelope = Math.max(Math.abs(x), this.envelope * this.release);
    const open = Math.min(1, Math.max(0, (2 * this.envelope) / threshold - 1));
    this.gain += (open - this.gain) * (open > this.gain ? this.attack : this.decay);
    this.sag += (Math.abs(x) - this.sag) * (1 - this.release);
    const gated = x * this.gain;
    this.pos = (this.pos + 1) & 31;
    this.input[this.pos] = gated;

    let y = 0;
    if (drive <= 1e-4) {
      y = gated;
    } else {
      const k = (1 + drive * 8) / (1 + this.sag * 0.65 * drive);
      const dryMix = 1 - 0.78 * drive;
      const wetMix = 0.78 * drive;
      const trim = 1 - 0.18 * drive;
      const asym = 0.19 * drive;
      const inputBuf = this.input;
      const shapedBuf = this.shaped;
      let hp = this.highPos;
      const p = this.pos;
      for (let phase = 0; phase < 4; phase++) {
        let u = 0;
        for (let i = phase, j = p; i < 65; i += 4, j--) u += taps[i]! * inputBuf[j & 31]!;
        u *= 4;
        hp = (hp + 1) & 127;
        const tube = Math.tanh(k * u * (1 + asym * Math.tanh(u)));
        shapedBuf[hp] = (u * dryMix + tube * wetMix) * trim;
      }
      this.highPos = hp;
      // Fold the symmetric 65-tap linear-phase FIR to halve multiplications.
      y = centerTap * shapedBuf[(hp - 32) & 127]!;
      for (let i = 0; i < 32; i++) {
        y += taps[i]! * (shapedBuf[(hp - i) & 127]! + shapedBuf[(hp - 64 + i) & 127]!);
      }
    }
    this.dc = y - this.previous + this.pole * this.dc;
    this.previous = y;
    return Math.max(-1, Math.min(1, this.dc));
  }
}
