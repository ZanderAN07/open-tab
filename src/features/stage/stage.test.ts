import { expression } from './expression';
import { DEFAULT_PREFERENCES } from '@/stores/uiStore';
import { getVibratoPreset } from '@/engines/vibratoPresets';
import {
  bendTravel,
  calculateNoteEnvelope,
  calculateStringDisplacement,
  contactPulse,
  evaluateBendEnvelope,
  evaluateSlidePosition,
  evaluateVibrato,
} from './physics';
import { describe, it, expect } from 'vitest';
import type { AlphaTabApi, model } from '@coderline/alphatab';
import { extractTimeline } from '@/engines/timeline';
import { interpolateTick, cameraTarget, glide, updateWindow } from './motion';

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
    expect(t.notes[0]?.endMs).toBeCloseTo((160 * 500) / 960);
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

describe('score-driven string motion', () => {
  const note = {
    ...extractTimeline(fixture(), 0).notes[0]!,
    palmMute: false,
    endTick: 960,
    slideTo: null,
    slideOut: 0,
    bendPoints: [
      { offset: 0, value: 0 },
      { offset: 18, value: 4 },
      { offset: 39, value: 4 },
      { offset: 60, value: 0 },
    ],
  };
  const preset = getVibratoPreset('natural').settings;
  it('interpolates rise, hold and release at their authored offsets', () => {
    expect(evaluateBendEnvelope(note, 144)).toBe(1);
    expect(evaluateBendEnvelope(note, 288)).toBe(2);
    expect(evaluateBendEnvelope(note, 624)).toBe(2);
    expect(evaluateBendEnvelope(note, 792)).toBe(1);
    expect(evaluateBendEnvelope(note, 960)).toBe(0);
    expect(bendTravel(2)).toBeCloseTo(0.85);
    expect(bendTravel(3)).toBeCloseTo(1.25);
  });
  it('preserves pre-bends, quarter tones and multiple peaks', () => {
    const multi = {
      ...note,
      bendPoints: [
        { offset: 0, value: 6 },
        { offset: 20, value: 1 },
        { offset: 40, value: 8 },
        { offset: 60, value: 2 },
      ],
    };
    expect([0, 320, 640, 960].map((t) => evaluateBendEnvelope(multi, t))).toEqual([3, 0.5, 4, 1]);
  });
  it('freezes phase at rest and reproduces the same displacement after backwards seeks', () => {
    const sample = (tick: number) =>
      bendTravel(evaluateBendEnvelope(note, tick)) + evaluateVibrato(note, tick, preset);
    const held = sample(525);
    expect(held).toBeGreaterThan(0.85);
    expect(sample(525)).toBe(held);
    expect(sample(315)).toBeLessThan(0.85);
    expect(sample(525)).toBe(held);
    expect(evaluateVibrato(note, 525, getVibratoPreset('off').settings)).toBe(0);
    expect(evaluateVibrato({ ...note, noteVibrato: 2 }, 400, preset)).toBeGreaterThan(0.18);
  });
  it('carries the vibrato phase across tied segments without another onset', () => {
    const sustained = { ...note, endTick: 1440, soundingEnd: 1440 };
    const first = { ...sustained, endTick: 530, tieTo: 2 };
    const next = { ...sustained, startTick: 530, tieFrom: 1 };
    for (const tick of [521, 529, 530, 548]) {
      expect(evaluateVibrato(tick < 530 ? first : next, tick, preset)).toBeCloseTo(
        evaluateVibrato(sustained, tick, preset),
      );
    }
  });
  it('leaves both endpoints fixed while rounding the finger contact', () => {
    const y = (x: number) => calculateStringDisplacement(x, 300, 1000, -18);
    expect(y(0)).toBe(0);
    expect(y(1000)).toBe(0);
    expect(y(300)).toBe(-18);
    expect(y(150)).toBeCloseTo(-9);
    expect(y(650)).toBeCloseTo(-9);
  });
  it('moves through intermediate frets and suppresses fresh attacks on ties', () => {
    const slide = { ...note, slideTo: 11, slideOut: 2 };
    expect([0, 480, 720, 960].map((t) => evaluateSlidePosition(slide, t))).toEqual([5, 5, 8, 11]);
    expect(evaluateSlidePosition({ ...slide, slideTo: 1 }, 720)).toBe(3);
    expect(evaluateSlidePosition({ ...note, slideIn: 1 }, 0)).toBe(2);
    expect(calculateNoteEnvelope({ ...note, tieFrom: 1 }, 0)).toBe(1);
    expect(contactPulse({ ...note, tieFrom: 1 }, 0)).toBe(0);
  });
  it('converts speed changes, tempo changes and wraps without carrying phase between anchors', () => {
    const score = fixture();
    const timeline = extractTimeline(score, 0, {
      masterBars: [
        {
          start: 0,
          masterBar: score.masterBars[0],
          tempoChanges: [
            { tick: 0, tempo: 120 },
            { tick: 960, tempo: 60 },
          ],
        },
      ],
    } as AlphaTabApi['tickCache']);
    expect(interpolateTick(timeline, 912, 100, 0.25, 1920)).toBeCloseTo(960);
    expect(interpolateTick(timeline, 912, 100, 2, 1920)).toBeCloseTo(1128);
    expect(interpolateTick(timeline, 1915, 100, 1, 1920)).toBe(1920);
    expect(interpolateTick(timeline, 480, 0, 2, 1920)).toBe(480);
  });
});

describe('String expression in score ticks', () => {
  it('follows pre-bends, holds and releases, including coincident control points', () => {
    const curve = [
      { offset: 0, value: 4 },
      { offset: 20, value: 4 },
      { offset: 20, value: 4 },
      { offset: 40, value: 0 },
      { offset: 60, value: 2 },
    ];
    const note = { ...extractTimeline(fixture(), 0).notes[0]!, bendPoints: curve };
    expect([0, 320, 480, 640, 960].map((tick) => evaluateBendEnvelope(note, tick))).toEqual([
      2, 2, 1, 0, 1,
    ]);
  });
  it('uses the configured wavelength on a held bend and is deterministic after a seek', () => {
    const note = { ...extractTimeline(fixture(), 0).notes[0]!, endTick: 960, bendPoints: [{ offset: 0, value: 4 }] };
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
    expect(evaluateSlidePosition(note, 0)).toBe(5);
    expect(evaluateSlidePosition(note, 820)).toBeGreaterThan(3);
    expect(evaluateSlidePosition(note, 960)).toBeCloseTo(3);
  });
});
