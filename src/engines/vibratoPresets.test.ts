import { describe, expect, it } from 'vitest';
import type { VibratoSettingsConfig } from '@/types/music';
import { VIBRATO_PRESETS, applyVibratoPresetToSettings, getVibratoPreset } from './vibratoPresets';

function makeDefaultSettings(): VibratoSettingsConfig {
  return {
    noteSlightAmplitude: 0.5,
    noteSlightLength: 360,
    noteWideAmplitude: 1,
    noteWideLength: 240,
    beatSlightAmplitude: 2,
    beatSlightLength: 480,
    beatWideAmplitude: 2,
    beatWideLength: 480,
  };
}

describe('vibratoPresets', () => {
  it('applies calibrated Natural semitone depths as alphaTab quarter tones', () => {
    const target = makeDefaultSettings();
    applyVibratoPresetToSettings(target, 'natural');
    expect(target).toEqual({
      noteSlightAmplitude: 0.4,
      noteSlightLength: 420,
      noteWideAmplitude: 0.76,
      noteWideLength: 320,
      beatSlightAmplitude: 0.56,
      beatSlightLength: 440,
      beatWideAmplitude: 1.04,
      beatWideLength: 360,
    });
  });

  it('zeroes all vibrato amplitudes in Off preset', () => {
    const target = makeDefaultSettings();
    applyVibratoPresetToSettings(target, 'off');
    expect(target.noteSlightAmplitude).toBe(0);
    expect(target.noteWideAmplitude).toBe(0);
    expect(target.beatSlightAmplitude).toBe(0);
    expect(target.beatWideAmplitude).toBe(0);
  });

  it('keeps amplitudes strictly monotonic from Off -> Subtle -> Natural -> Expressive', () => {
    expect(VIBRATO_PRESETS.map((p) => p.id)).toEqual(['off', 'subtle', 'natural', 'expressive']);
    const off = getVibratoPreset('off').settings;
    const subtle = getVibratoPreset('subtle').settings;
    const natural = getVibratoPreset('natural').settings;
    const expressive = getVibratoPreset('expressive').settings;

    expect(off.noteSlightAmplitude).toBeLessThan(subtle.noteSlightAmplitude);
    expect(subtle.noteSlightAmplitude).toBeLessThan(natural.noteSlightAmplitude);
    expect(natural.noteSlightAmplitude).toBeLessThan(expressive.noteSlightAmplitude);
    expect(natural.noteWideAmplitude).toBeLessThan(expressive.noteWideAmplitude);
  });
});
