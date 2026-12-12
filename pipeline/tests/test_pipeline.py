"""Pytest suite for OpenTab's Python open-dataset import & tablature pipeline."""
from __future__ import annotations

import struct
import xml.etree.ElementTree as ET

from pipeline.difficulty import estimate_difficulty, sha256_bytes
from pipeline.license_verifier import verify_license
from pipeline.midi_parser import parse_midi_bytes
from pipeline.musicxml_writer import QuantizedSlot, build_guitar_musicxml
from pipeline.tab_converter import (
    STANDARD_GUITAR_TUNING_HIGH_TO_LOW,
    TabNote,
    assign_guitar_tablature,
)


def _build_minimal_midi() -> bytes:
    """Construct a valid 1-track SMF Format 0 MIDI with 4 quarter notes (E2, A2, D3, G3)."""
    events = bytearray()
    # Tempo 120 BPM (500000 us/beat)
    events += bytes([0x00, 0xFF, 0x51, 0x03, 0x07, 0xA1, 0x20])
    # Time sig 4/4
    events += bytes([0x00, 0xFF, 0x58, 0x04, 0x04, 0x02, 0x18, 0x08])
    for pitch in (40, 45, 50, 55):
        events += bytes([0x00, 0x90, pitch, 96])
        events += bytes([0x83, 0x60, 0x80, pitch, 0])  # delta = 480 ticks (VLQ 0x83 0x60)
    events += bytes([0x00, 0xFF, 0x2F, 0x00])

    header = b"MThd" + struct.pack(">IHHH", 6, 0, 1, 480)
    track = b"MTrk" + struct.pack(">I", len(events)) + bytes(events)
    return header + track


def test_license_verifier_allows_open_and_rejects_conflicts() -> None:
    assert verify_license("Public Domain").approved is True
    assert verify_license("Creative Commons Attribution-ShareAlike 3.0").spdx == "CC-BY-SA-3.0"
    assert verify_license("CC-BY-4.0").redistributable is True
    assert verify_license("Public Domain", has_conflict=True).approved is False
    assert verify_license("CC-BY-NC-4.0").approved is False
    assert verify_license("CC-BY-4.0", copyright_text="All Rights Reserved 2020").approved is False
    assert verify_license("").approved is False


def test_midi_parser_reads_notes_and_tempo() -> None:
    parsed = parse_midi_bytes(_build_minimal_midi())
    assert parsed.tempo_bpm == 120
    assert parsed.time_sig_num == 4
    assert parsed.time_sig_den == 4
    assert [n.pitch for n in parsed.notes] == [40, 45, 50, 55]


def test_dp_guitar_tablature_converter_assigns_playable_distinct_strings() -> None:
    # Open E minor chord (E2, B2, E3, G3, B3, E4) followed by G major melody notes
    beats = [[40, 47, 52, 55, 59, 64], [55], [57], [59]]
    solved = assign_guitar_tablature(beats, STANDARD_GUITAR_TUNING_HIGH_TO_LOW)
    assert len(solved) == 4
    chord = solved[0]
    assert len(chord) == 6
    # All 6 chord notes must land on 6 distinct strings with frets <= 4
    assert len({n.string for n in chord}) == 6
    assert all(0 <= n.fret <= 4 for n in chord)
    assert all(n.estimated is True for n in chord)


def test_musicxml_writer_emits_valid_tab_markup() -> None:
    measures = [
        [
            QuantizedSlot(4, [TabNote(40, 6, 0, estimated=True)]),
            QuantizedSlot(4, [TabNote(45, 5, 0, estimated=True)]),
            QuantizedSlot(4, [TabNote(50, 4, 0, estimated=True)]),
            QuantizedSlot(4, [TabNote(55, 3, 0, estimated=True)]),
        ]
    ]
    xml = build_guitar_musicxml(
        title="Unit Test Study",
        composer="OpenTab",
        rights="CC0-1.0",
        tempo_bpm=100,
        time_sig_num=4,
        time_sig_den=4,
        key_fifths=0,
        measures=measures,
    )
    root = ET.fromstring(xml)
    assert root.findtext(".//work-title") == "Unit Test Study"
    frets = [el.text for el in root.findall(".//technical/fret")]
    strings = [el.text for el in root.findall(".//technical/string")]
    assert frets == ["0", "0", "0", "0"]
    assert strings == ["6", "5", "4", "3"]


def test_difficulty_estimator_and_hashing() -> None:
    easy_groups = [[TabNote(40, 6, 0)], [TabNote(45, 5, 0)], [TabNote(50, 4, 0)]]
    diff, techs = estimate_difficulty(tempo_bpm=80, duration_seconds=6.0, note_groups=easy_groups)
    assert diff == "Beginner"
    assert isinstance(techs, list)
    assert sha256_bytes(b"opentab") == sha256_bytes(b"opentab")
