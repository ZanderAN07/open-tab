import { describe, it, expect } from 'vitest';
import type { AlphaTabApi, model } from '@coderline/alphatab';
import { extractTimeline } from '@/engines/timeline';
import { cameraTarget, glide, updateWindow } from './motion';

function fixture() {
  const note = {
    id: 1,
    string: 2,
    realValue: 57,
    fret: 5,
    vibrato: 1,
    isPalmMute: true,
    bendPoints: [{ value: 2 }],
    slideOutType: 1,
    slideTarget: { fret: 3 },
  };
  const beats = [
    { index: 1, playbackStart: 960, playbackDuration: 960, notes: [{ ...note, id: 2, fret: 16 }] },
    {
      index: 0,
      playbackStart: 0,
      playbackDuration: 960,
      notes: [note, { ...note, string: 1, id: 3 }],
    },
  ];
  const masterBar = { index: 0, start: 0, tempoAutomations: [], section: { text: 'Intro' } };
  const staff = { bars: [{ voices: [{ beats }] }], isPercussion: false };
  return {
    masterBars: [masterBar],
    tempo: 120,
    tracks: [{ staves: [staff], playbackInfo: { primaryChannel: 0 } }],
  } as unknown as model.Score;
}
describe('Stage playback map', () => {
  it('orders voices, keeps chords together and reads guitar effects', () => {
    const t = extractTimeline(fixture(), 0);
    expect(t.notes.map((n) => n.startTick)).toEqual([0, 0, 960]);
    expect(t.notes[0]).toMatchObject({
      vibrato: true,
      bendSemitones: 1,
      palmMute: true,
      slideType: 'down',
      sectionLabel: 'Intro',
    });
    expect(t.notes[0]?.endMs).toBeCloseTo(500);
    expect(Object.isFrozen(t.notes[0])).toBe(true);
    expect(t.sectionMarkers).toEqual([{ tick: 0, label: 'Intro' }]);
  });
  it('uses played repeats and tempo changes for time conversion', () => {
    const score = fixture();
    const cache = {
      masterBars: [0, 1920].map((start) => ({
        start,
        masterBar: score.masterBars[0],
        tempoChanges: [
          { tick: start, tempo: 120 },
          { tick: start + 960, tempo: 60 },
        ],
      })),
    } as AlphaTabApi['tickCache'];
    const t = extractTimeline(score, 0, cache);
    expect(t.measureTicks).toEqual([0, 1920]);
    expect(t.notes[3]?.startMs).toBeCloseTo(1500);
    expect(t.tickAt(t.timeAt(2810))).toBeCloseTo(2810);
    expect(new Set(t.notes.map((n) => n.id)).size).toBe(6);
  });
  it('handles missing and percussion tracks', () => {
    const score = fixture();
    expect(extractTimeline(score, 4).notes).toEqual([]);
    score.tracks[0]!.staves[0]!.isPercussion = true;
    expect(extractTimeline(score, 0).notes).toEqual([]);
  });
  it('finds active chords and the next onset across forward and backward seeks', () => {
    const t = extractTimeline(fixture(), 0),
      w = { first: 0, next: 0, last: 0 };
    updateWindow(w, t, 960, 1);
    expect(w.next).toBe(3);
    updateWindow(w, t, 0, 0.25);
    expect(w).toEqual({ first: 0, next: 2, last: 2 });
    updateWindow(w, t, 499, 1);
    expect(t.notes[w.next]?.startTick).toBe(960);
    expect(w.last).toBe(3);
  });
  it('eases without overshoot and clamps the camera to playable frets', () => {
    const t = extractTimeline(fixture(), 0),
      w = { first: 0, next: 0, last: 0 };
    updateWindow(w, t, 960, 1);
    expect(cameraTarget(t, w, 960, 10, 3)).toBe(21);
    const mid = glide(5, 16, 100);
    expect(mid).toBeGreaterThan(5);
    expect(mid).toBeLessThan(16);
    expect(glide(mid, 16, 100)).toBeCloseTo(glide(5, 16, 200));
  });
});

import { pitchAt, expression, slideFret } from './expression';
import { getVibratoPreset } from '@/engines/vibratoPresets';
import { DEFAULT_PREFERENCES } from '@/stores/uiStore';

describe('String expression in score ticks', () => {
  it('follows pre-bends, holds and releases, including coincident control points', () => {
    const curve = [
      { offset: 0, value: 4 },
      { offset: 20, value: 4 },
      { offset: 20, value: 4 },
      { offset: 40, value: 0 },
      { offset: 60, value: 2 },
    ];
    expect([0, 1 / 3, 0.5, 2 / 3, 1].map((t) => pitchAt(curve, t))).toEqual([4, 4, 2, 0, 2]);
  });
  it('uses the configured wavelength on a held bend and is deterministic after a seek', () => {
    const note = { ...extractTimeline(fixture(), 0).notes[0]!, bend: [{ offset: 0, value: 4 }] };
    const v = getVibratoPreset('natural').settings;
    const sample = (tick: number) =>
      expression(note, tick, { ...DEFAULT_PREFERENCES, stageReduced: false }, v);
    expect(sample(0)).toBeCloseTo(0.84);
    expect(sample(315)).toBeCloseTo(0.64);
    expect(sample(525)).toBeCloseTo(1.04);
    expect(sample(315)).toBeCloseTo(0.64);
    expect(expression(note, 315, DEFAULT_PREFERENCES, getVibratoPreset('off').settings)).toBeCloseTo(
      0.84,
    );
    expect(slideFret(note, 0)).toBe(5);
    expect(slideFret(note, 820)).toBeGreaterThan(3);
    expect(slideFret(note, 960)).toBeCloseTo(3);
  });
});
