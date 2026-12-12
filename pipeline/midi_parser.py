"""Pure-Python Standard MIDI File (SMF Format 0 & 1) parser with zero external dependencies."""
from __future__ import annotations

import struct
from dataclasses import dataclass, field


@dataclass
class MidiNoteEvent:
    pitch: int
    start_tick: int
    end_tick: int
    velocity: int
    channel: int
    track_index: int


@dataclass
class ParsedMidi:
    ticks_per_beat: int
    tempo_bpm: int
    time_sig_num: int
    time_sig_den: int
    key_fifths: int
    key_mode: str
    duration_seconds: float
    track_names: list[str] = field(default_factory=list)
    notes: list[MidiNoteEvent] = field(default_factory=list)


def _read_vlq(data: bytes, offset: int) -> tuple[int, int]:
    value = 0
    while offset < len(data):
        byte = data[offset]
        offset += 1
        value = (value << 7) | (byte & 0x7F)
        if not (byte & 0x80):
            break
    return value, offset


def parse_midi_bytes(data: bytes) -> ParsedMidi:
    """Parse a Standard MIDI File (Format 0 or 1) into normalized note & tempo events."""
    if len(data) < 14 or data[:4] != b"MThd":
        raise ValueError("Invalid MIDI header (missing MThd).")

    header_len = struct.unpack(">I", data[4:8])[0]
    _fmt, num_tracks, division = struct.unpack(">HHH", data[8:14])
    if division & 0x8000:
        raise ValueError("SMPTE MIDI time division is not supported.")
    ticks_per_beat = max(1, division)

    offset = 8 + header_len
    tempo_us_per_beat = 500_000  # default 120 BPM
    found_tempo = False
    time_sig_num = 4
    time_sig_den = 4
    found_ts = False
    key_fifths = 0
    key_mode = "major"

    all_notes: list[MidiNoteEvent] = []
    track_names: list[str] = []

    for track_idx in range(num_tracks):
        if offset + 8 > len(data) or data[offset : offset + 4] != b"MTrk":
            break
        track_len = struct.unpack(">I", data[offset + 4 : offset + 8])[0]
        track_end = min(len(data), offset + 8 + track_len)
        pos = offset + 8
        offset = track_end

        abs_tick = 0
        running_status = 0
        active_notes: dict[tuple[int, int], tuple[int, int]] = {}
        t_name = ""

        while pos < track_end:
            delta, pos = _read_vlq(data, pos)
            abs_tick += delta
            if pos >= track_end:
                break

            status = data[pos]
            if status < 0x80:
                status = running_status
            else:
                pos += 1
                if status < 0xF0:
                    running_status = status

            if status == 0xFF:  # Meta event
                if pos >= track_end:
                    break
                meta_type = data[pos]
                pos += 1
                meta_len, pos = _read_vlq(data, pos)
                meta_bytes = data[pos : pos + meta_len]
                pos += meta_len

                if meta_type == 0x03 and not t_name:
                    t_name = meta_bytes.decode("latin1", errors="ignore").strip()
                elif meta_type == 0x51 and len(meta_bytes) == 3 and not found_tempo:
                    tempo_us_per_beat = (
                        (meta_bytes[0] << 16) | (meta_bytes[1] << 8) | meta_bytes[2]
                    )
                    found_tempo = True
                elif meta_type == 0x58 and len(meta_bytes) >= 2 and not found_ts:
                    time_sig_num = max(1, meta_bytes[0])
                    time_sig_den = 2 ** meta_bytes[1]
                    found_ts = True
                elif meta_type == 0x59 and len(meta_bytes) >= 2:
                    key_fifths = struct.unpack("b", bytes([meta_bytes[0]]))[0]
                    key_mode = "minor" if meta_bytes[1] == 1 else "major"
                elif meta_type == 0x2F:
                    break
            elif status in (0xF0, 0xF7):
                sysex_len, pos = _read_vlq(data, pos)
                pos += sysex_len
            else:
                cmd = status & 0xF0
                ch = status & 0x0F
                if cmd in (0xC0, 0xD0):
                    pos += 1
                elif cmd in (0x80, 0x90, 0xA0, 0xB0, 0xE0):
                    if pos + 2 > track_end:
                        break
                    d1, d2 = data[pos], data[pos + 1]
                    pos += 2
                    if cmd == 0x90 and d2 > 0:
                        if ch != 9:  # Skip percussion channel for melodic guitar track
                            prev = active_notes.pop((ch, d1), None)
                            if prev is not None and abs_tick > prev[0]:
                                all_notes.append(
                                    MidiNoteEvent(d1, prev[0], abs_tick, prev[1], ch, track_idx)
                                )
                            active_notes[(ch, d1)] = (abs_tick, d2)
                    elif cmd == 0x80 or (cmd == 0x90 and d2 == 0):
                        prev = active_notes.pop((ch, d1), None)
                        if prev is not None:
                            end_t = max(prev[0] + max(1, ticks_per_beat // 8), abs_tick)
                            all_notes.append(
                                MidiNoteEvent(d1, prev[0], end_t, prev[1], ch, track_idx)
                            )

        # Flush any still-open notes at end of track
        for (ch, pitch), (start_t, vel) in active_notes.items():
            end_t = max(start_t + ticks_per_beat // 2, abs_tick)
            all_notes.append(MidiNoteEvent(pitch, start_t, end_t, vel, ch, track_idx))

        if t_name:
            track_names.append(t_name)

    all_notes.sort(key=lambda n: (n.start_tick, n.pitch))
    tempo_bpm = max(35, min(260, round(60_000_000 / max(100_000, tempo_us_per_beat))))
    max_tick = max((n.end_tick for n in all_notes), default=0)
    duration_seconds = (max_tick / ticks_per_beat) * (60.0 / tempo_bpm)

    return ParsedMidi(
        ticks_per_beat=ticks_per_beat,
        tempo_bpm=tempo_bpm,
        time_sig_num=time_sig_num,
        time_sig_den=time_sig_den,
        key_fifths=key_fifths,
        key_mode=key_mode,
        duration_seconds=duration_seconds,
        track_names=track_names,
        notes=all_notes,
    )
