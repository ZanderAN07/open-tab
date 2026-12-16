import { midi } from '@coderline/alphatab';
import type {
  GuitarToneConfig,
  TimelineNoteEvent,
  TrackNoteTimeline,
  VibratoSettingsConfig,
} from '@/types/music';
import { evaluateNoteVibrato } from './vibratoPresets';

// alphaTab's per-note wheel spans +/-16 semitones in a 32-bit MIDI 2 word.
const semitone = 2 ** 27;
const voiceId = (channel: number, key: number) => 128 * channel + key;

/**
 * Edit the engine's playback copy, never the imported score. Keep channels,
 * repeats, CC automation, timing and existing pitch anchors intact.
 */
export function shapeGuitarMidi(
  file: midi.MidiFile,
  guitars: Map<number, TrackNoteTimeline>,
  programs: GuitarToneConfig['guitarPrograms'],
  vibrato: VibratoSettingsConfig,
  gmArticulations = true,
) {
  const notes = new Map<number, Map<number, TimelineNoteEvent>>();
  for (const [index, timeline] of guitars) {
    const lookup = new Map<number, TimelineNoteEvent>();
    for (const n of timeline.notes) {
      if (
        n.legatoFrom !== null ||
        n.palmMute ||
        n.dead ||
        n.harmonicType === 1 ||
        (n.bendPoints.length && n.noteVibrato)
      )
        lookup.set(n.startTick * 128 + n.midiNote, n);
    }
    notes.set(index, lookup);
  }
  for (const track of file.tracks) {
    const currentProgram = new Map<number, number>();
    const events: midi.MidiEvent[] = [];
    const last = new Map<number, midi.NoteBendEvent>();
    const combined = new Map<number, TimelineNoteEvent>();
    const additions: midi.NoteBendEvent[] = [];
    for (const event of track.events) {
      events.push(event);
      const lookup = notes.get(event.track);
      if (!lookup) continue;
      if (event instanceof midi.ProgramChangeEvent) {
        const voice = programs?.[event.track];
        if (
          voice !== undefined &&
          voice >= 26 &&
          voice <= 30 &&
          event.program >= 26 &&
          event.program <= 30
        )
          event.program = voice;
        currentProgram.set(event.channel, event.program);
      } else if (event instanceof midi.NoteOffEvent) {
        const id = voiceId(event.channel, event.noteKey);
        last.delete(id);
        combined.delete(id);
      } else if (event instanceof midi.NoteOnEvent) {
        const note = lookup.get((event.tick - file.tickShift) * 128 + event.noteKey);
        if (!note) continue;
        // AlphaSynth selects a sample at note-on and releases it by
        // channel/key. Bracket only that onset, even inside a chord.
        const program = currentProgram.get(event.channel);
        const patch = note.dead || note.palmMute ? 28 : note.harmonicType === 1 ? 27 : null;
        if (
          gmArticulations &&
          program !== undefined &&
          program >= 26 &&
          program <= 30 &&
          patch !== null &&
          patch !== program
        ) {
          events.pop();
          events.push(
            new midi.ProgramChangeEvent(event.track, event.tick, event.channel, patch),
            event,
            new midi.ProgramChangeEvent(event.track, event.tick, event.channel, program),
          );
        }
        // Soften subsequent contacts and avoid retriggering the hard pick layer.
        const factor = note.dead
          ? 0.54
          : note.legatoFrom !== null
            ? 0.79
            : note.palmMute
              ? 0.87
              : 1;
        event.noteVelocity = Math.max(1, Math.round(event.noteVelocity * factor));
        if (note.bendPoints.length && note.noteVibrato)
          combined.set(voiceId(event.channel, event.noteKey), note);
      } else if (event instanceof midi.NoteBendEvent) {
        const id = voiceId(event.channel, event.noteKey);
        const prev = last.get(id);
        const note = combined.get(id);
        const modulation = (tick: number) =>
          note ? semitone * evaluateNoteVibrato(note, tick - file.tickShift, vibrato) : 0;
        // alphaTab normally generates only six steps per semitone. Insert
        // intermediate wheel points, including vibrato on a held bend.
        if (prev && (prev.value !== event.value || note)) {
          const duration = event.tick - prev.tick;
          for (let d = 12; d < duration; d += 12) {
            const tick = prev.tick + d;
            const value =
              prev.value + ((event.value - prev.value) * d) / duration + modulation(tick);
            additions.push(
              new midi.NoteBendEvent(
                event.track,
                tick,
                event.channel,
                event.noteKey,
                Math.round(value),
              ),
            );
          }
        }
        if (note) {
          last.set(
            id,
            new midi.NoteBendEvent(
              event.track,
              event.tick,
              event.channel,
              event.noteKey,
              event.value,
            ),
          );
          event.value += Math.round(modulation(event.tick));
        } else last.set(id, event);
      }
    }
    if (additions.length || events.length !== track.events.length) {
      for (const e of additions) events.push(e);
      if (additions.length) events.sort((a, b) => a.tick - b.tick);
      track.events.length = 0;
      for (const e of events) track.events.push(e);
    }
  }
}
