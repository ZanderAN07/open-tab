import { midi } from '@coderline/alphatab';
import { describe, expect, it } from 'vitest';
import type { TimelineNoteEvent, TrackNoteTimeline } from '@/types/music';
import { shapeGuitarMidi } from './guitarMidi';
import { getVibratoPreset } from './vibratoPresets';
import { getTonePreset } from './guitarToneChain';
import { referenceLevel, rememberSound, restoreSound } from './songSound';

describe('OpenTab guitar playback', () => {
  const natural = getVibratoPreset('natural').settings;
  const note = {
    startTick: 0,
    endTick: 960,
    midiNote: 62,
    legatoFrom: null,
    noteVibrato: 1,
    vibratoStart: 0,
    tieTo: null,
    bendPoints: [
      { offset: 0, value: 4 },
      { offset: 60, value: 4 },
    ],
  } as TimelineNoteEvent;
  const timeline = (n: TimelineNoteEvent) => new Map([[0, { notes: [n] } as TrackNoteTimeline]]);
  it('combines a sustained full bend with the Stage vibrato depth without changing other channels', () => {
    const file = new midi.MidiFile();
    const full = 2 ** 31 + 2 * 2 ** 27;
    const changes = [
      new midi.ProgramChangeEvent(0, 0, 0, 30),
      new midi.ProgramChangeEvent(1, 0, 2, 29),
      new midi.ProgramChangeEvent(2, 0, 4, 34),
    ];
    for (const e of changes) file.addEvent(e);
    file.addEvent(new midi.NoteBendEvent(0, 0, 0, 62, full));
    file.addEvent(new midi.NoteOnEvent(0, 0, 0, 62, 95));
    file.addEvent(new midi.NoteBendEvent(0, 960, 0, 62, full));
    file.addEvent(new midi.NoteOffEvent(0, 960, 0, 62, 0));
    file.addEvent(new midi.NoteBendEvent(0, 1920, 0, 62, 2 ** 31));
    shapeGuitarMidi(file, timeline(note), { 0: 27, 2: 27 }, natural);
    expect(changes.map((e) => e.program)).toEqual([27, 29, 34]);
    const bends = file.events.filter((e) => e instanceof midi.NoteBendEvent);
    const cents = (tick: number) =>
      ((bends.find((e) => e.tick === tick)!.value - full) / 2 ** 27) * 100;
    expect(cents(108)).toBeCloseTo(20, 0);
    expect(cents(312)).toBeCloseTo(-20, 0);
    expect(cents(960)).toBe(0);
    expect(bends.filter((e) => e.tick > 960)).toHaveLength(1);
  });
  it('softens legato notes but preserves the attack and timing of picked notes', () => {
    const file = new midi.MidiFile();
    const picked = new midi.NoteOnEvent(0, 0, 0, 60, 95);
    const hammer = new midi.NoteOnEvent(0, 0, 0, 62, 95);
    file.addEvent(picked);
    file.addEvent(hammer);
    shapeGuitarMidi(file, timeline({ ...note, legatoFrom: 5 }), undefined, natural);
    expect([picked.noteVelocity, hammer.noteVelocity, hammer.tick]).toEqual([95, 75, 0]);
  });
  it.each([
    [{ palmMute: true }, 28],
    [{ dead: true }, 28],
    [{ harmonicType: 1 }, 27],
  ] as const)('voices just the marked chord member %o and restores its program', (mark, patch) => {
    for (const gm of [true, false]) {
      const file = new midi.MidiFile();
      const program = new midi.ProgramChangeEvent(0, 0, 0, 30);
      const marked = new midi.NoteOnEvent(0, 0, 0, 62, 95);
      const ordinary = new midi.NoteOnEvent(0, 0, 0, 67, 95);
      for (const event of [program, marked, ordinary]) file.addEvent(event);
      shapeGuitarMidi(file, timeline({ ...note, ...mark }), undefined, natural, gm);
      const sequence = file.events.map((e) =>
        e instanceof midi.ProgramChangeEvent ? e.program : e,
      );
      expect(sequence).toEqual(gm ? [30, patch, marked, 30, ordinary] : [30, marked, ordinary]);
    }
  });

  it('stores the instrument, echo and source balance per song', () => {
    const toneConfig = { ...getTonePreset('lead').config, guitarPrograms: { 0: 27 }, delayMs: 310 };
    rememberSound('a', { toneConfig, backingVolume: 0.37, mixBalance: 0.6 });
    expect(restoreSound('a')).toMatchObject({ toneConfig, backingVolume: 0.37, mixBalance: 0.6 });
    expect(restoreSound('b').toneConfig.guitarPrograms).toBeUndefined();
  });
  it('estimates a starting level without boosting silence or quiet references', () => {
    const measure = (level: number) =>
      referenceLevel({
        numberOfChannels: 1,
        length: 4000,
        sampleRate: 1000,
        getChannelData: () => new Float32Array(4000).fill(level, 1200),
      } as AudioBuffer);
    expect(measure(0)).toBe(1);
    expect(measure(0.03)).toBe(1);
    expect(measure(0.3)).toBeCloseTo(0.5);
  });
});
