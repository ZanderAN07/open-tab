"""Playable guitar tablature fingering solver using dynamic programming.

Maps arbitrary musical pitches / simultaneous chords onto optimal (string, fret)
positions considering tuning, capo, available frets, chord playability (no two
simultaneous notes on the same string, ergonomic left-hand stretch <= 4 frets),
open strings, and minimum hand movement across consecutive beats.
"""
from __future__ import annotations

from dataclasses import dataclass

# Standard 6-string guitar tuning: string 1 (high E4) down to string 6 (low E2)
STANDARD_GUITAR_TUNING_HIGH_TO_LOW: tuple[int, ...] = (64, 59, 55, 50, 45, 40)
DROP_D_TUNING_HIGH_TO_LOW: tuple[int, ...] = (64, 59, 55, 50, 45, 38)
BASS_4_TUNING_HIGH_TO_LOW: tuple[int, ...] = (43, 38, 33, 28)


@dataclass(frozen=True)
class TabNote:
    """1-based string number where 1 = highest-pitched string (MusicXML convention)."""

    midi_pitch: int
    string: int
    fret: int
    estimated: bool = True


def _candidate_positions(
    midi_pitch: int,
    tuning_high_to_low: tuple[int, ...],
    capo: int,
    max_fret: int,
) -> list[tuple[int, int]]:
    """Return all valid (string_1_based, fret) pairs for a given MIDI pitch."""
    candidates: list[tuple[int, int]] = []
    p = midi_pitch
    min_playable = min(tuning_high_to_low) + capo
    max_playable = max(tuning_high_to_low) + capo + max_fret

    # Octave-fold out-of-range pitches gently into playable guitar register
    while p < min_playable:
        p += 12
    while p > max_playable:
        p -= 12

    for idx, open_midi in enumerate(tuning_high_to_low):
        fret = p - (open_midi + capo)
        if 0 <= fret <= max_fret:
            candidates.append((idx + 1, fret))
    return candidates


def _enumerate_chord_voicings(
    pitches: list[int],
    tuning_high_to_low: tuple[int, ...],
    capo: int,
    max_fret: int,
    max_span: int = 4,
) -> list[tuple[tuple[int, int, int], ...]]:
    """Generate playable voicings: tuples of (pitch, string_1_based, fret) on distinct strings."""
    unique_pitches = sorted(set(pitches))[: len(tuning_high_to_low)]
    if not unique_pitches:
        return [()]

    per_note_candidates = [
        _candidate_positions(p, tuning_high_to_low, capo, max_fret) for p in unique_pitches
    ]

    voicings: list[tuple[tuple[int, int, int], ...]] = []

    def backtrack(idx: int, used_strings: set[int], current: list[tuple[int, int, int]]) -> None:
        if len(voicings) >= 48:
            return
        if idx == len(unique_pitches):
            fretted = [f for _, _, f in current if f > 0]
            if fretted and (max(fretted) - min(fretted)) > max_span:
                return
            voicings.append(tuple(current))
            return

        pitch = unique_pitches[idx]
        for string_num, fret in per_note_candidates[idx]:
            if string_num in used_strings:
                continue
            used_strings.add(string_num)
            current.append((pitch, string_num, fret))
            backtrack(idx + 1, used_strings, current)
            current.pop()
            used_strings.remove(string_num)

    backtrack(0, set(), [])

    # If strict span <= 4 yields nothing (e.g. wide piano chord), relax span to 6 or drop inner voice
    if not voicings and max_span < 6:
        return _enumerate_chord_voicings(unique_pitches, tuning_high_to_low, capo, max_fret, max_span=6)
    if not voicings and len(unique_pitches) > 1:
        # Preserve bass + top melody note
        reduced = [unique_pitches[0], unique_pitches[-1]]
        return _enumerate_chord_voicings(reduced, tuning_high_to_low, capo, max_fret, max_span=6)
    return voicings or [()]


def _voicing_center_fret(voicing: tuple[tuple[int, int, int], ...], fallback: float) -> float:
    fretted = [f for _, _, f in voicing if f > 0]
    if not fretted:
        return fallback
    return sum(fretted) / len(fretted)


def _voicing_static_cost(voicing: tuple[tuple[int, int, int], ...]) -> float:
    """Prefer low-to-mid neck ergonomic positions, open strings, and compact finger spans."""
    if not voicing:
        return 0.0
    fretted = [f for _, _, f in voicing if f > 0]
    open_count = sum(1 for _, _, f in voicing if f == 0)
    if not fretted:
        return -0.5 * open_count
    avg_fret = sum(fretted) / len(fretted)
    span = max(fretted) - min(fretted)
    # Slight preference for frets 0..9 and tight spans, small bonus for open strings
    return 0.35 * avg_fret + 0.9 * span - 0.35 * open_count + (2.0 if max(fretted) > 12 else 0.0)


def assign_guitar_tablature(
    beat_pitches: list[list[int]],
    tuning_high_to_low: tuple[int, ...] = STANDARD_GUITAR_TUNING_HIGH_TO_LOW,
    capo: int = 0,
    max_fret: int = 19,
) -> list[list[TabNote]]:
    """Solve globally minimal-movement guitar fingerings across a sequence of beats."""
    if not beat_pitches:
        return []

    states_per_beat: list[list[tuple[tuple[int, int, int], ...]]] = [
        _enumerate_chord_voicings(pitches, tuning_high_to_low, capo, max_fret)
        for pitches in beat_pitches
    ]

    # Viterbi dynamic programming over candidate voicings per beat
    dp_cost: list[list[float]] = []
    dp_prev: list[list[int]] = []

    first_states = states_per_beat[0]
    dp_cost.append([_voicing_static_cost(st) for st in first_states])
    dp_prev.append([-1] * len(first_states))

    for t in range(1, len(states_per_beat)):
        prev_states = states_per_beat[t - 1]
        prev_costs = dp_cost[t - 1]
        curr_states = states_per_beat[t]

        curr_costs: list[float] = []
        curr_prev: list[int] = []

        for curr_v in curr_states:
            static_c = _voicing_static_cost(curr_v)
            curr_center = _voicing_center_fret(curr_v, 2.0)
            curr_strings = {s for _, s, _ in curr_v}

            best_c = float("inf")
            best_p = 0
            for p_idx, prev_v in enumerate(prev_states):
                prev_center = _voicing_center_fret(prev_v, curr_center)
                hand_shift = abs(curr_center - prev_center)
                prev_strings = {s for _, s, _ in prev_v}
                string_jump = (
                    abs(min(curr_strings) - min(prev_strings))
                    if curr_strings and prev_strings
                    else 0
                )
                trans_cost = 1.15 * hand_shift + 0.15 * string_jump
                total = prev_costs[p_idx] + static_c + trans_cost
                if total < best_c:
                    best_c = total
                    best_p = p_idx
            curr_costs.append(best_c)
            curr_prev.append(best_p)

        dp_cost.append(curr_costs)
        dp_prev.append(curr_prev)

    # Backtrack optimal path
    last_costs = dp_cost[-1]
    best_idx = min(range(len(last_costs)), key=lambda i: last_costs[i])
    chosen: list[tuple[tuple[int, int, int], ...]] = []
    for t in range(len(states_per_beat) - 1, -1, -1):
        chosen.append(states_per_beat[t][best_idx])
        best_idx = dp_prev[t][best_idx]
    chosen.reverse()

    return [
        [TabNote(midi_pitch=p, string=s, fret=f, estimated=True) for (p, s, f) in voicing]
        for voicing in chosen
    ]
