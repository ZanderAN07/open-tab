"""Clean MusicXML 3.1 generator emitting alphaTab-verified 6-string guitar TAB + standard notation."""
from __future__ import annotations

import xml.etree.ElementTree as ET
from dataclasses import dataclass

from pipeline.tab_converter import STANDARD_GUITAR_TUNING_HIGH_TO_LOW, TabNote

MIDI_TO_STEP_ALTER: tuple[tuple[str, int], ...] = (
    ("C", 0),
    ("C", 1),
    ("D", 0),
    ("D", 1),
    ("E", 0),
    ("F", 0),
    ("F", 1),
    ("G", 0),
    ("G", 1),
    ("A", 0),
    ("A", 1),
    ("B", 0),
)

KEY_NAMES_MAJOR: dict[int, str] = {
    -7: "Cb Major",
    -6: "Gb Major",
    -5: "Db Major",
    -4: "Ab Major",
    -3: "Eb Major",
    -2: "Bb Major",
    -1: "F Major",
    0: "C Major",
    1: "G Major",
    2: "D Major",
    3: "A Major",
    4: "E Major",
    5: "B Major",
    6: "F# Major",
    7: "C# Major",
}

KEY_NAMES_MINOR: dict[int, str] = {
    -7: "Ab Minor",
    -6: "Eb Minor",
    -5: "Bb Minor",
    -4: "F Minor",
    -3: "C Minor",
    -2: "G Minor",
    -1: "D Minor",
    0: "A Minor",
    1: "E Minor",
    2: "B Minor",
    3: "F# Minor",
    4: "C# Minor",
    5: "G# Minor",
    6: "D# Minor",
    7: "A# Minor",
}

DURATION_TYPE_MAP: dict[int, tuple[str, bool]] = {
    1: ("16th", False),
    2: ("eighth", False),
    3: ("eighth", True),
    4: ("quarter", False),
    6: ("quarter", True),
    8: ("half", False),
    12: ("half", True),
    16: ("whole", False),
}


@dataclass
class QuantizedSlot:
    """A quantized musical event on a 16th-note grid (divisions = 4 per quarter note)."""

    duration_sixteenths: int
    notes: list[TabNote]


def fifths_to_key_name(fifths: int, mode: str = "major") -> str:
    clamped = max(-7, min(7, fifths))
    if mode.lower() == "minor":
        return KEY_NAMES_MINOR.get(clamped, "A Minor")
    return KEY_NAMES_MAJOR.get(clamped, "C Major")


def _split_duration(sixteenths: int) -> list[int]:
    """Decompose an arbitrary 16th-note duration into standard MusicXML notehead values."""
    out: list[int] = []
    remaining = max(1, sixteenths)
    for unit in (16, 12, 8, 6, 4, 3, 2, 1):
        while remaining >= unit:
            out.append(unit)
            remaining -= unit
    return out


def build_guitar_musicxml(
    *,
    title: str,
    composer: str,
    rights: str,
    tempo_bpm: int,
    time_sig_num: int,
    time_sig_den: int,
    key_fifths: int,
    measures: list[list[QuantizedSlot]],
    part_name: str = "Guitar",
    midi_program: int = 25,
    tuning_high_to_low: tuple[int, ...] = STANDARD_GUITAR_TUNING_HIGH_TO_LOW,
) -> str:
    """Serialize quantized guitar tablature measures into valid MusicXML 3.1 Partwise."""
    root = ET.Element("score-partwise", version="3.1")

    work = ET.SubElement(root, "work")
    ET.SubElement(work, "work-title").text = title.strip() or "Untitled Guitar Piece"

    ident = ET.SubElement(root, "identification")
    creator = ET.SubElement(ident, "creator", type="composer")
    creator.text = composer.strip() or "Traditional"
    ET.SubElement(ident, "rights").text = rights.strip()

    part_list = ET.SubElement(root, "part-list")
    sp = ET.SubElement(part_list, "score-part", id="P1")
    ET.SubElement(sp, "part-name").text = part_name
    si = ET.SubElement(sp, "score-instrument", id="P1-I1")
    ET.SubElement(si, "instrument-name").text = part_name
    mi = ET.SubElement(sp, "midi-instrument", id="P1-I1")
    ET.SubElement(mi, "midi-channel").text = "1"
    ET.SubElement(mi, "midi-program").text = str(max(1, min(128, midi_program)))

    part = ET.SubElement(root, "part", id="P1")
    string_count = len(tuning_high_to_low)

    for m_idx, slots in enumerate(measures):
        measure_el = ET.SubElement(part, "measure", number=str(m_idx + 1))

        if m_idx == 0:
            attrs = ET.SubElement(measure_el, "attributes")
            ET.SubElement(attrs, "divisions").text = "4"  # 4 divisions per quarter = 16th grid
            key_el = ET.SubElement(attrs, "key")
            ET.SubElement(key_el, "fifths").text = str(max(-7, min(7, key_fifths)))
            time_el = ET.SubElement(attrs, "time")
            ET.SubElement(time_el, "beats").text = str(time_sig_num)
            ET.SubElement(time_el, "beat-type").text = str(time_sig_den)
            clef = ET.SubElement(attrs, "clef")
            ET.SubElement(clef, "sign").text = "TAB"
            ET.SubElement(clef, "line").text = "5"

            staff_details = ET.SubElement(attrs, "staff-details")
            ET.SubElement(staff_details, "staff-lines").text = str(string_count)
            # MusicXML staff-tuning line="1" is the lowest string up to line="N" highest string
            for line_idx, open_midi in enumerate(reversed(tuning_high_to_low), start=1):
                st = ET.SubElement(staff_details, "staff-tuning", line=str(line_idx))
                step, alter = MIDI_TO_STEP_ALTER[open_midi % 12]
                octave = (open_midi // 12) - 1
                ET.SubElement(st, "tuning-step").text = step
                if alter:
                    ET.SubElement(st, "tuning-alter").text = str(alter)
                ET.SubElement(st, "tuning-octave").text = str(octave)

            direction = ET.SubElement(measure_el, "direction", placement="above")
            dtype = ET.SubElement(direction, "direction-type")
            metro = ET.SubElement(dtype, "metronome")
            ET.SubElement(metro, "beat-unit").text = "quarter"
            ET.SubElement(metro, "per-minute").text = str(tempo_bpm)
            ET.SubElement(direction, "sound", tempo=str(tempo_bpm))

        for slot in slots:
            pieces = _split_duration(slot.duration_sixteenths)
            for p_idx, dur in enumerate(pieces):
                note_type, dotted = DURATION_TYPE_MAP.get(dur, ("quarter", False))
                if not slot.notes:
                    n_el = ET.SubElement(measure_el, "note")
                    ET.SubElement(n_el, "rest")
                    ET.SubElement(n_el, "duration").text = str(dur)
                    ET.SubElement(n_el, "type").text = note_type
                    if dotted:
                        ET.SubElement(n_el, "dot")
                else:
                    for n_i, tab_note in enumerate(slot.notes):
                        n_el = ET.SubElement(measure_el, "note")
                        if n_i > 0:
                            ET.SubElement(n_el, "chord")
                        step, alter = MIDI_TO_STEP_ALTER[tab_note.midi_pitch % 12]
                        octave = (tab_note.midi_pitch // 12) - 1
                        pitch_el = ET.SubElement(n_el, "pitch")
                        ET.SubElement(pitch_el, "step").text = step
                        if alter:
                            ET.SubElement(pitch_el, "alter").text = str(alter)
                        ET.SubElement(pitch_el, "octave").text = str(octave)
                        ET.SubElement(n_el, "duration").text = str(dur)
                        ET.SubElement(n_el, "type").text = note_type
                        if dotted:
                            ET.SubElement(n_el, "dot")
                        if p_idx > 0:
                            ET.SubElement(n_el, "tie", type="stop")
                        if p_idx < len(pieces) - 1:
                            ET.SubElement(n_el, "tie", type="start")
                        notations = ET.SubElement(n_el, "notations")
                        tech = ET.SubElement(notations, "technical")
                        ET.SubElement(tech, "string").text = str(tab_note.string)
                        ET.SubElement(tech, "fret").text = str(tab_note.fret)

    ET.indent(root, space="  ")
    xml_body = ET.tostring(root, encoding="unicode")
    return (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<!DOCTYPE score-partwise PUBLIC "-//Recordare//DTD MusicXML 3.1 Partwise//EN" '
        '"http://www.musicxml.org/dtds/partwise.dtd">\n'
        + xml_body
        + "\n"
    )
