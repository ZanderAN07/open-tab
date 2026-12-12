"""Musical difficulty estimation and SHA-256 deduplication helpers."""
from __future__ import annotations

import hashlib

from pipeline.models import DifficultyLevel
from pipeline.tab_converter import TabNote


def sha256_bytes(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def estimate_difficulty(
    *,
    tempo_bpm: int,
    duration_seconds: float,
    note_groups: list[list[TabNote]],
) -> tuple[DifficultyLevel, list[str]]:
    """Estimate playing difficulty & guitar techniques from actual tablature geometry."""
    non_empty = [g for g in note_groups if g]
    if not non_empty:
        return "Beginner", []

    total_notes = sum(len(g) for g in non_empty)
    notes_per_sec = total_notes / max(1.0, duration_seconds)
    max_fret = max((n.fret for g in non_empty for n in g), default=0)
    polyphonic_ratio = sum(1 for g in non_empty if len(g) >= 2) / len(non_empty)

    # Measure average position shifts
    shifts: list[int] = []
    prev_pos: float | None = None
    for g in non_empty:
        fretted = [n.fret for n in g if n.fret > 0]
        if not fretted:
            continue
        pos = sum(fretted) / len(fretted)
        if prev_pos is not None:
            shifts.append(abs(round(pos - prev_pos)))
        prev_pos = pos
    avg_shift = (sum(shifts) / len(shifts)) if shifts else 0.0

    score = 0.0
    score += min(3.0, notes_per_sec * 0.55)
    score += min(2.0, max_fret / 8.0)
    score += polyphonic_ratio * 2.0
    score += min(2.0, avg_shift * 0.65)
    if tempo_bpm >= 135:
        score += 0.8

    if score < 3.1:
        diff: DifficultyLevel = "Beginner"
    elif score < 5.4:
        diff = "Intermediate"
    else:
        diff = "Advanced"

    techniques: list[str] = []
    if polyphonic_ratio >= 0.35:
        techniques.append("Fingerstyle / Polyphony")
    elif polyphonic_ratio >= 0.15:
        techniques.append("Chordal Accompaniment")
    else:
        techniques.append("Single-Note Melody")

    if max_fret >= 9:
        techniques.append("Upper-Neck Shifting")
    if notes_per_sec >= 4.0:
        techniques.append("Fast Alternate Picking")
    if any(n.fret == 0 for g in non_empty for n in g):
        techniques.append("Open-String Voicings")

    return diff, techniques
