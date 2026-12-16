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
