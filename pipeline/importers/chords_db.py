"""Importer for tombatossals/chords-db (MIT License) Guitar Chord Database."""
from __future__ import annotations

import json
from pathlib import Path

import requests

CHORDS_DB_RAW_URL = (
    "https://raw.githubusercontent.com/tombatossals/chords-db/master/lib/guitar.json"
)


def import_chords_db(output_path: Path, cache_dir: Path, dry_run: bool = False) -> dict:
    """Download and normalize the MIT-licensed guitar chord database."""
    cache_file = cache_dir / "chords-db-guitar.json"
    cache_dir.mkdir(parents=True, exist_ok=True)

    if cache_file.exists() and cache_file.stat().st_size > 10_000:
        raw_data = json.loads(cache_file.read_text(encoding="utf-8"))
    else:
        resp = requests.get(CHORDS_DB_RAW_URL, timeout=30)
        resp.raise_for_status()
        raw_data = resp.json()
        cache_file.write_text(json.dumps(raw_data), encoding="utf-8")

    keys = raw_data.get("keys", [])
    suffixes = raw_data.get("suffixes", [])
    chords_map = raw_data.get("chords", {})

    total_chords = 0
    total_voicings = 0
    normalized_chords: dict[str, list[dict]] = {}

    for key_name, chord_list in chords_map.items():
        clean_list: list[dict] = []
        for entry in chord_list:
            positions = entry.get("positions", [])
            valid_positions = [
                {
                    "frets": p["frets"],
                    "fingers": p.get("fingers", []),
                    "baseFret": p.get("baseFret", 1),
                    "barres": p.get("barres", []),
                    "capo": bool(p.get("capo", False)),
                    "midi": p.get("midi", []),
                }
                for p in positions
                if isinstance(p.get("frets"), list) and len(p["frets"]) == 6
            ]
            if not valid_positions:
                continue
            total_chords += 1
            total_voicings += len(valid_positions)
            clean_list.append(
                {
                    "key": entry.get("key", key_name),
                    "suffix": entry.get("suffix", "major"),
                    "positions": valid_positions,
                }
            )
        normalized_chords[key_name] = clean_list

    payload = {
        "source": "https://github.com/tombatossals/chords-db",
        "license": "MIT",
        "attribution": "tombatossals/chords-db (MIT License)",
        "keys": keys,
        "suffixes": suffixes,
        "totalChords": total_chords,
        "totalVoicings": total_voicings,
        "chords": normalized_chords,
    }

    if not dry_run:
        output_path.parent.mkdir(parents=True, exist_ok=True)
        output_path.write_text(json.dumps(payload, separators=(",", ":")), encoding="utf-8")

    return {
        "keys": len(keys),
        "suffixes": len(suffixes),
        "totalChords": total_chords,
        "totalVoicings": total_voicings,
        "output": str(output_path),
    }
