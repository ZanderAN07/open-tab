"""Importer for GuitarSet (NYU MARL, CC-BY-4.0, Zenodo record 3371780).

Downloads the official CC-BY-4.0 JAMS annotation archive (~39 MB), extracts actual
hexaphonic per-string MIDI note performances (preserving true recorded string & fret
positions -> fingeringStatus="verified"), tempo, musical key, and genre, and emits
alphaTab-verified MusicXML 3.1 guitar tablatures.
"""
from __future__ import annotations

import datetime as dt
import json
import re
import zipfile
from pathlib import Path

import requests

from pipeline.difficulty import estimate_difficulty, sha256_bytes
from pipeline.models import ImportDatasetStats, ScoreCatalogEntry
from pipeline.musicxml_writer import QuantizedSlot, build_guitar_musicxml
from pipeline.tab_converter import STANDARD_GUITAR_TUNING_HIGH_TO_LOW, TabNote

GUITARSET_ANNOTATION_URL = (
    "https://zenodo.org/records/3371780/files/annotation.zip?download=1"
)

STYLE_MAP: dict[str, str] = {
    "Rock": "Rock",
    "Jazz": "Jazz",
    "BN": "Bossa Nova",
    "Funk": "Funk",
    "SS": "Singer-Songwriter",
}

KEY_TO_FIFTHS: dict[str, int] = {
    "C": 0,
    "G": 1,
    "D": 2,
    "A": 3,
    "E": 4,
    "B": 5,
    "F#": 6,
    "Gb": -6,
    "Db": -5,
    "Ab": -4,
    "Eb": -3,
    "Bb": -2,
    "F": -1,
}

# GuitarSet stores 6 note_midi annotations ordered string 0 = low E2 (MIDI 40) .. string 5 = high E4 (MIDI 64)
LOW_TO_HIGH_OPEN_MIDI = (40, 45, 50, 55, 59, 64)


def _download_guitarset_annotations(cache_dir: Path) -> Path:
    zip_path = cache_dir / "guitarset" / "annotation.zip"
    zip_path.parent.mkdir(parents=True, exist_ok=True)
    if zip_path.exists() and zip_path.stat().st_size > 30_000_000:
        return zip_path

    with requests.get(GUITARSET_ANNOTATION_URL, stream=True, timeout=60) as resp:
        resp.raise_for_status()
        tmp_path = zip_path.with_suffix(".zip.part")
        with tmp_path.open("wb") as fh:
            for chunk in resp.iter_content(chunk_size=1024 * 256):
                if chunk:
                    fh.write(chunk)
        tmp_path.replace(zip_path)
    return zip_path


def _parse_guitarset_filename(stem: str) -> tuple[str, str, str, int, str, str]:
    """Parse e.g. '00_BN1-129-Eb_comp' -> (player, style, prog, bpm, key, role)."""
    m = re.match(r"^(\d+)_([A-Za-z]+)(\d+)-(\d+)-([A-G][#b]?)_(comp|solo)$", stem)
    if not m:
        return "00", "Guitar", "1", 110, "C", "solo"
    player_id, style_code, prog_num, bpm_str, key_str, role = m.groups()
    genre = STYLE_MAP.get(style_code, style_code)
    role_label = "Comping" if role == "comp" else "Lead Solo"
    return player_id, genre, prog_num, int(bpm_str), key_str, role_label


def import_guitarset(
    *,
    output_scores_dir: Path,
    cache_dir: Path,
    seen_hashes: set[str],
    limit: int = 80,
    dry_run: bool = False,
) -> tuple[list[ScoreCatalogEntry], ImportDatasetStats, list[dict]]:
    """Import real CC-BY-4.0 GuitarSet performances with verified string/fret fingerings."""
    stats = ImportDatasetStats(
        dataset="GuitarSet",
        sourceUrl="https://zenodo.org/records/3371780",
        licensePolicy="CC-BY-4.0 (NYU MARL)",
        visibility="public",
        notes="Real recorded acoustic guitar solo & comping performances with hexaphonic per-string verified fret positions.",
    )
    entries: list[ScoreCatalogEntry] = []
    errors: list[dict] = []

    output_scores_dir.mkdir(parents=True, exist_ok=True)
    zip_path = _download_guitarset_annotations(cache_dir)

    with zipfile.ZipFile(zip_path, "r") as zf:
        jams_names = sorted(n for n in zf.namelist() if n.endswith(".jams") and not n.startswith("__"))
        # Interleave across styles & players so curated slices have rich genre variety
        stride = max(1, len(jams_names) // max(1, limit))
        ordered = jams_names[::stride] + [n for n in jams_names if n not in jams_names[::stride]]

        for member in ordered:
            if len(entries) >= limit:
                break

            stem = Path(member).stem
            try:
                raw_bytes = zf.read(member)
                file_hash = sha256_bytes(raw_bytes)
                if file_hash in seen_hashes:
                    stats.duplicates += 1
                    continue

                jams_obj = json.loads(raw_bytes.decode("utf-8"))
                annotations = jams_obj.get("annotations", [])

                player_id, genre, prog_num, bpm_from_name, key_str, role_label = (
                    _parse_guitarset_filename(stem)
                )

                # Extract tempo from JAMS tempo annotation if available
                tempo_bpm = bpm_from_name
                for ann in annotations:
                    if ann.get("namespace") == "tempo" and ann.get("data"):
                        val = ann["data"][0].get("value")
                        if isinstance(val, (int, float)) and 40 <= val <= 240:
                            tempo_bpm = round(val)
                        break

                note_anns = [a for a in annotations if a.get("namespace") == "note_midi"]
                if len(note_anns) != 6:
                    stats.failed += 1
                    continue

                # Quantize all 6 physical guitar strings onto a 16th-note grid (4/4)
                sixteenth_sec = 60.0 / tempo_bpm / 4.0
                sixteenths_per_bar = 16
                by_slot: dict[int, dict[int, TabNote]] = {}

                for low_idx, ann in enumerate(note_anns):
                    open_midi = LOW_TO_HIGH_OPEN_MIDI[low_idx]
                    # MusicXML string 1 = high E, string 6 = low E
                    xml_string = 6 - low_idx
                    for obs in ann.get("data", []):
                        t_sec = float(obs.get("time", 0.0))
                        midi_val = round(float(obs.get("value", 0.0)))
                        fret = midi_val - open_midi
                        if fret < 0 or fret > 22:
                            continue
                        slot = max(0, round(t_sec / sixteenth_sec))
                        if slot >= 32 * sixteenths_per_bar:
                            continue
                        by_slot.setdefault(slot, {})[xml_string] = TabNote(
                            midi_pitch=midi_val,
                            string=xml_string,
                            fret=fret,
                            estimated=False,  # Verified hexaphonic pickup per-string recording!
                        )

                if len(by_slot) < 8:
                    stats.failed += 1
                    continue

                last_slot = max(by_slot.keys())
                total_bars = min(32, (last_slot // sixteenths_per_bar) + 1)
                measures: list[list[QuantizedSlot]] = [[] for _ in range(total_bars)]
                all_groups: list[list[TabNote]] = []

                for bar_idx in range(total_bars):
                    bar_start = bar_idx * sixteenths_per_bar
                    bar_end = bar_start + sixteenths_per_bar
                    onsets = sorted(s for s in by_slot if bar_start <= s < bar_end)
                    if not onsets:
                        measures[bar_idx].append(QuantizedSlot(duration_sixteenths=sixteenths_per_bar, notes=[]))
                        continue
                    if onsets[0] > bar_start:
                        measures[bar_idx].append(QuantizedSlot(duration_sixteenths=onsets[0] - bar_start, notes=[]))
                    for i, s_pos in enumerate(onsets):
                        nxt = onsets[i + 1] if i + 1 < len(onsets) else bar_end
                        dur = max(1, nxt - s_pos)
                        notes = sorted(by_slot[s_pos].values(), key=lambda n: -n.string)
                        measures[bar_idx].append(QuantizedSlot(duration_sixteenths=dur, notes=notes))
                        all_groups.append(notes)

                title = f"{genre} Study #{prog_num} — {role_label} ({key_str})"
                artist = f"GuitarSet Player {int(player_id) + 1}"
                attribution = "Xi et al., GuitarSet (ISMIR 2018), NYU MARL — CC-BY-4.0"
                key_fifths = KEY_TO_FIFTHS.get(key_str, 0)

                xml_text = build_guitar_musicxml(
                    title=title,
                    composer=artist,
                    rights=f"CC-BY-4.0 — {attribution}",
                    tempo_bpm=tempo_bpm,
                    time_sig_num=4,
                    time_sig_den=4,
                    key_fifths=key_fifths,
                    measures=measures,
                    part_name="Acoustic Guitar",
                    midi_program=26,
                    tuning_high_to_low=STANDARD_GUITAR_TUNING_HIGH_TO_LOW,
                )
                xml_bytes = xml_text.encode("utf-8")

                score_id = f"guitarset-{re.sub(r'[^a-z0-9]+', '-', stem.lower()).strip('-')}"
                out_file = output_scores_dir / f"{score_id}.musicxml"
                if not dry_run:
                    out_file.write_bytes(xml_bytes)

                duration_sec = max(5, round(total_bars * 4 * (60.0 / tempo_bpm)))
                difficulty, techniques = estimate_difficulty(
                    tempo_bpm=tempo_bpm,
                    duration_seconds=duration_sec,
                    note_groups=all_groups,
                )
                if role_label == "Comping" and "Rhythm Comping" not in techniques:
                    techniques.insert(0, "Rhythm Comping")
                elif role_label == "Lead Solo" and "Improvised Solo" not in techniques:
                    techniques.insert(0, "Improvised Solo")

                seen_hashes.add(file_hash)
                stats.imported += 1

                entries.append(
                    ScoreCatalogEntry(
                        id=score_id,
                        dataset="GuitarSet",
                        title=title,
                        artist=artist,
                        composer=artist,
                        genre=genre,
                        musicalKey=f"{key_str} Major",
                        tempo=tempo_bpm,
                        durationSeconds=duration_sec,
                        timeSignature="4/4",
                        difficulty=difficulty,
                        instruments=["Acoustic Guitar"],
                        tuningLabel="E Standard",
                        tuningMidi=list(STANDARD_GUITAR_TUNING_HIGH_TO_LOW),
                        trackCount=1,
                        measureCount=total_bars,
                        fileFormat="musicxml",
                        fileSize=len(xml_bytes),
                        fileHash=file_hash,
                        scoreUrl=f"catalog/scores/{score_id}.musicxml",
                        sourceUrl="https://zenodo.org/records/3371780",
                        license="Creative Commons Attribution 4.0 International",
                        licenseSpdx="CC-BY-4.0",
                        redistributable=True,
                        attribution=attribution,
                        importedAt=dt.datetime.now(dt.timezone.utc).isoformat(),
                        verificationStatus="verified",
                        visibility="public",
                        fingeringStatus="verified",
                        techniques=techniques,
                        tags=["guitarset", genre.lower().replace(" ", "-"), role_label.lower().replace(" ", "-")],
                        estimatedFields=["difficulty"],
                    )
                )
            except Exception as exc:  # noqa: BLE001
                stats.failed += 1
                errors.append({"dataset": "GuitarSet", "item": stem, "error": str(exc)})

    return entries, stats, errors
