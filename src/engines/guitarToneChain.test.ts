import { describe, expect, it } from 'vitest';
import {
  TONE_PRESETS,
  createAsymmetricTubeCurve,
  createCabinetImpulseBuffer,
  createStudioRoomImpulseBuffer,
  getTonePreset,
  sanitizeToneConfig,
} from './guitarToneChain';

function createMockAudioContext(sampleRate = 44100): BaseAudioContext {
  return {
    sampleRate,
    createBuffer(channels: number, length: number, sr: number) {
      const channelData = Array.from({ length: channels }, () => new Float32Array(length));
      return {
        numberOfChannels: channels,
        length,
        sampleRate: sr,
        duration: length / sr,
        getChannelData: (ch: number) => channelData[ch]!,
      } as unknown as AudioBuffer;
    },
  } as unknown as BaseAudioContext;
}

describe('guitarToneChain DSP & presets', () => {
  it('provides all 6 studio tone presets and clamps out-of-range parameters safely', () => {
    expect(TONE_PRESETS.map((p) => p.id)).toEqual([
      'bypass',
      'studio-clean',
      'warm-tube',
      'rock-cabinet',
      'lead',
      'acoustic-room',
    ]);

    const clean = getTonePreset('studio-clean').config;
    expect(clean.cabEnabled).toBe(true);
    expect(clean.cabProfile).toBe('1x12-clean');

    const clamped = sanitizeToneConfig({
      presetId: 'rock-cabinet',
      drive: 180,
      bassDb: -20,
      midDb: 12,
      trebleDb: 3.44,
      cabEnabled: true,
      cabProfile: '4x12-rock',
      reverbMix: -15,
    });
    expect(clamped.drive).toBe(100);
    expect(clamped.bassDb).toBe(-6);
    expect(clamped.midDb).toBe(6);
    expect(clamped.trebleDb).toBe(3.4);
    expect(clamped.reverbMix).toBe(0);
  });

  it('produces linear response at drive=0 and bounded asymmetric soft-clipping at drive>0', () => {
    const linear = createAsymmetricTubeCurve(0, 256);
    expect(linear[0]).toBeCloseTo(-1, 4);
    expect(linear[255]).toBeCloseTo(1, 4);

    const driven = createAsymmetricTubeCurve(60, 256);
    for (let i = 0; i < driven.length; i += 1) {
      const v = driven[i]!;
      expect(Number.isFinite(v)).toBe(true);
      expect(v).toBeGreaterThanOrEqual(-1);
      expect(v).toBeLessThanOrEqual(1);
    }
    // Verify asymmetry (even-order tube harmonic bias): |f(+0.5)| != |f(-0.5)|
    const pos = driven[Math.floor(256 * 0.75)]!;
    const neg = driven[Math.floor(256 * 0.25)]!;
    expect(Math.abs(pos + neg)).toBeGreaterThan(0.005);
  });

  it('synthesizes finite, non-zero stereo cabinet and room reverb impulse buffers', () => {
    const ctx = createMockAudioContext(44100);
    for (const profile of ['1x12-clean', '2x12-warm', '4x12-rock', 'acoustic-body'] as const) {
      const ir = createCabinetImpulseBuffer(ctx, profile);
      expect(ir.numberOfChannels).toBe(2);
      expect(ir.length).toBe(256);
      const ch0 = ir.getChannelData(0);
      let energy = 0;
      for (let i = 0; i < ch0.length; i += 1) {
        expect(Number.isFinite(ch0[i]!)).toBe(true);
        energy += ch0[i]! * ch0[i]!;
      }
      expect(energy).toBeGreaterThan(0.5);
      expect(energy).toBeLessThan(1.5);
    }

    const room = createStudioRoomImpulseBuffer(ctx, 0.5);
    expect(room.numberOfChannels).toBe(2);
    expect(room.length).toBe(22050);
    expect(room.getChannelData(0).some((v) => Math.abs(v) > 0.1)).toBe(true);
  });
});

import { TubeChannel } from './ampDsp';
import { scoreTrimDb } from './songSound';

const renderTube = (drive: number, frequency = 375) => {
  const channel = new TubeChannel(48000);
  return Float32Array.from({ length: 24000 }, (_, i) =>
    channel.process(0.55 * Math.sin((2 * Math.PI * frequency * i) / 48000), drive, 0.001),
  );
};
function amplitude(x: Float32Array, hz: number) {
  let a = 0,
    b = 0;
  for (let i = 8000; i < x.length; i++) {
    const phase = (2 * Math.PI * hz * i) / 48000;
    a += x[i]! * Math.sin(phase);
    b += x[i]! * Math.cos(phase);
  }
  return (Math.hypot(a, b) * 2) / (x.length - 8000);
}
describe('4x amp', () => {
  it('bounds drive and removes the asymmetric DC term', () => {
    const x = renderTube(1);
    expect(x.every((v) => Number.isFinite(v) && Math.abs(v) <= 1)).toBe(true);
    expect(amplitude(x, 0)).toBeLessThan(0.0001);
    const lead = renderTube(0.68),
      clean = renderTube(0.12);
    expect(amplitude(lead, 1125)).toBeGreaterThan(8 * amplitude(clean, 1125));
    expect(amplitude(lead, 750)).toBeGreaterThan(0.001);
  });
  it('rejects the 14997 Hz alias of the third harmonic at 11001 Hz', () => {
    const x = renderTube(0.95, 11001);
    expect(amplitude(x, 14997)).toBeLessThan(0.003);
    expect(amplitude(x, 11001)).toBeGreaterThan(0.25);
  });
  it('closes smoothly even on quiet residual noise', () => {
    const c = new TubeChannel(48000);
    const y = Float32Array.from({ length: 48000 }, (_, i) =>
      c.process((i < 10000 ? 0.2 : 0.0005) * Math.sin(i * 0.03), 0.8, 0.005),
    );
    expect(y.slice(0, 100).every((v, i) => Math.abs(v - (y[i - 1] ?? 0)) < 0.035)).toBe(true);
    expect(y.slice(44000).every((v) => Math.abs(v) < 1e-6)).toBe(true);
    expect(y.slice(10000, 10100).some((v) => Math.abs(v) > 0.03)).toBe(true);
  });
  it('bounds normalization on quiet and dense scores', () => {
    const solo = { program: 27, drums: false, volume: 15, bars: 8, energy: 35 };
    expect(scoreTrimDb([solo])).toBeGreaterThan(scoreTrimDb([solo, { ...solo, drums: true }]));
    expect(scoreTrimDb(Array(32).fill(solo))).toBe(-6);
    expect(scoreTrimDb([{ ...solo, volume: 1 }])).toBe(4);
    expect(scoreTrimDb([{ ...solo, energy: 0 }])).toBe(0);
  });
});
