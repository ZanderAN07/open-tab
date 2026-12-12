"""Importer for Mutopia Project Classical Guitar catalog (Public Domain & CC licenses).

Fetches live .rdf metadata and .mid performances from mutopiaproject.org, verifies
individual piece licensing, quantizes MIDI note streams, solves playable 6-string
guitar fingerings via DP, and writes alphaTab-ready MusicXML 3.1 files.
"""
from __future__ import annotations

import datetime as dt
import re
import xml.etree.ElementTree as ET
from pathlib import Path

import requests

from pipeline.difficulty import estimate_difficulty, sha256_bytes
from pipeline.license_verifier import verify_license
from pipeline.midi_parser import MidiNoteEvent, parse_midi_bytes
from pipeline.models import ImportDatasetStats, ScoreCatalogEntry
from pipeline.musicxml_writer import QuantizedSlot, build_guitar_musicxml, fifths_to_key_name
from pipeline.tab_converter import STANDARD_GUITAR_TUNING_HIGH_TO_LOW, assign_guitar_tablature

MUTOPIA_SEARCH_URL = "https://www.mutopiaproject.org/cgibin/make-table.cgi"

COMPOSER_NAME_MAP: dict[str, str] = {
    "AguadoD": "Dionisio Aguado",
    "BachJS": "Johann Sebastian Bach",
    "CarcassiM": "Matteo Carcassi",
    "CarulliF": "Ferdinando Carulli",
    "CosteN": "Napoléon Coste",
    "GiulianiM": "Mauro Giuliani",
    "MertzJK": "Johann Kaspar Mertz",
    "MilanL": "Luys de Milán",
    "PaganiniN": "Niccolò Paganini",
    "SanzG": "Gaspar Sanz",
    "SorF": "Fernando Sor",
    "TarregaF": "Francisco Tárrega",
    "Traditional": "Traditional",
    "WeissSL": "Sylvius Leopold Weiss",
    "Anonymous": "Anonymous",
}

MP_NS = {"mp": "http://www.mutopiaproject.org/piece-data/0.1/"}


def _humanize_composer(code: str) -> str:
    cleaned = code.strip()
    if cleaned in COMPOSER_NAME_MAP:
        return COMPOSER_NAME_MAP[cleaned]
    # Convert "LastnameFI" -> "Lastname, F. I."
    m = re.match(r"^([A-Z][a-z]+)([A-Z]+)$", cleaned)
    if m:
        initials = ". ".join(list(m.group(2))) + "."
        return f"{initials} {m.group(1)}"
    return cleaned or "Classical Composer"


def _discover_mutopia_guitar_midis(max_candidates: int, cache_dir: Path) -> list[str]:
    """Paginate Mutopia's official Guitar instrument table to discover real MIDI URLs."""
    cache_file = cache_dir / "mutopia_guitar_urls.txt"
    if cache_file.exists():
        cached = [line.strip() for line in cache_file.read_text(encoding="utf-8").splitlines() if line.strip()]
        if len(cached) >= max_candidates:
            return cached[:max_candidates]

    urls: list[str] = []
    seen: set[str] = set()
    start_at = 0

    while len(urls) < max_candidates and start_at < 500:
        params = {
            "searchingfor": "",
            "Composer": "",
            "Instrument": "Guitar",
            "Style": "",
            "collection": "",
            "id": "",
            "solo": "",
            "recent": "",
            "timelength": "",
            "timeunit": "",
            "lilyversion": "",
            "preview": "0",
            "startat": str(start_at),
        }
        resp = requests.get(MUTOPIA_SEARCH_URL, params=params, timeout=25)
        resp.raise_for_status()
        found = re.findall(r"https?://www\.mutopiaproject\.org/ftp/[^\s\"<>]+\.mid", resp.text)
        if not found:
            break
        new_in_page = 0
        for u in found:
            if u not in seen:
                seen.add(u)
                urls.append(u)
                new_in_page += 1
        if new_in_page == 0:
            break
        start_at += 10

    if urls:
        cache_dir.mkdir(parents=True, exist_ok=True)
        cache_file.write_text("\n".join(urls) + "\n", encoding="utf-8")
    return urls[:max_candidates]


def _quantize_midi_to_measures(
    notes: list[MidiNoteEvent],
    ticks_per_beat: int,
    time_sig_num: int,
    time_sig_den: int,
    max_measures: int = 48,
) -> tuple[list[list[QuantizedSlot]], list[list[int]]]:
    """Quantize MIDI notes onto a 16th-note grid and group into measures."""
    sixteenth_ticks = max(1.0, ticks_per_beat / 4.0)
    sixteenths_per_bar = max(4, round(time_sig_num * (16 / max(1, time_sig_den))))

    by_grid: dict[int, list[int]] = {}
    for n in notes:
        slot_idx = max(0, round(n.start_tick / sixteenth_ticks))
        bar_idx = slot_idx // sixteenths_per_bar
        if bar_idx >= max_measures:
            continue
        by_grid.setdefault(slot_idx, []).append(n.pitch)

    if not by_grid:
        return [], []

    last_slot = max(by_grid.keys())
    total_bars = min(max_measures, (last_slot // sixteenths_per_bar) + 1)

    # Collect ordered beat pitch lists so DP tab converter runs globally across the whole piece
    event_slots: list[tuple[int, int, int, list[int]]] = []  # (bar_idx, local_pos, dur, pitches)
    for bar_idx in range(total_bars):
        bar_start = bar_idx * sixteenths_per_bar
        bar_end = bar_start + sixteenths_per_bar
        onsets = sorted(pos for pos in by_grid if bar_start <= pos < bar_end)
        if not onsets:
            event_slots.append((bar_idx, 0, sixteenths_per_bar, []))
            continue

        if onsets[0] > bar_start:
            event_slots.append((bar_idx, 0, onsets[0] - bar_start, []))

        for i, pos in enumerate(onsets):
            nxt = onsets[i + 1] if i + 1 < len(onsets) else bar_end
            dur = max(1, nxt - pos)
            event_slots.append((bar_idx, pos - bar_start, dur, by_grid[pos]))

    beat_pitches = [ev[3] for ev in event_slots]
    solved_tabs = assign_guitar_tablature(beat_pitches, STANDARD_GUITAR_TUNING_HIGH_TO_LOW)

    measures: list[list[QuantizedSlot]] = [[] for _ in range(total_bars)]
    for (bar_idx, _local, dur, _pitches), tab_notes in zip(event_slots, solved_tabs):
        measures[bar_idx].append(QuantizedSlot(duration_sixteenths=dur, notes=tab_notes))

    return measures, beat_pitches


def import_mutopia_guitar(
    *,
    output_scores_dir: Path,
    cache_dir: Path,
    seen_hashes: set[str],
    limit: int = 80,
    dry_run: bool = False,
) -> tuple[list[ScoreCatalogEntry], ImportDatasetStats, list[dict]]:
    """Download, verify, convert, and index Mutopia Project classical guitar scores."""
    stats = ImportDatasetStats(
        dataset="Mutopia Project",
        sourceUrl="https://github.com/MutopiaProject/MutopiaProject",
        licensePolicy="Public Domain / Creative Commons Attribution / CC BY-SA",
        visibility="public",
        notes="Classical guitar repertoire converted from official Mutopia .mid + .rdf metadata with DP guitar fingering estimation.",
    )
    entries: list[ScoreCatalogEntry] = []
    errors: list[dict] = []

    raw_cache = cache_dir / "mutopia"
    raw_cache.mkdir(parents=True, exist_ok=True)
    output_scores_dir.mkdir(parents=True, exist_ok=True)

    # Request a modest buffer above limit to account for skips/duplicates
    mid_urls = _discover_mutopia_guitar_midis(max(limit + 25, int(limit * 1.4)), raw_cache)

    for mid_url in mid_urls:
        if len(entries) >= limit:
            break

        slug = mid_url.rstrip("/").split("/")[-1].removesuffix(".mid")
        rdf_url = mid_url[:-4] + ".rdf"
        cached_rdf = raw_cache / f"{slug}.rdf"
        cached_mid = raw_cache / f"{slug}.mid"

        try:
            if cached_rdf.exists():
                rdf_text = cached_rdf.read_text(encoding="utf-8", errors="ignore")
            else:
                r_rdf = requests.get(rdf_url, timeout=15)
                if r_rdf.status_code != 200:
                    stats.failed += 1
                    errors.append({"dataset": "Mutopia Project", "item": slug, "error": f"RDF HTTP {r_rdf.status_code}"})
                    continue
                rdf_text = r_rdf.text
                cached_rdf.write_text(rdf_text, encoding="utf-8")

            rdf_root = ET.fromstring(rdf_text)

            def _txt(tag: str) -> str:
                el = rdf_root.find(f".//mp:{tag}", MP_NS)
                return (el.text or "").strip() if el is not None else ""

            raw_license = _txt("licence")
            lic_check = verify_license(raw_license)
            if not lic_check.approved:
                stats.licenseConflicts += 1
                errors.append({"dataset": "Mutopia Project", "item": slug, "error": lic_check.reason})
                continue

            if cached_mid.exists():
                mid_bytes = cached_mid.read_bytes()
            else:
                r_mid = requests.get(mid_url, timeout=15)
                if r_mid.status_code != 200:
                    stats.failed += 1
                    errors.append({"dataset": "Mutopia Project", "item": slug, "error": f"MIDI HTTP {r_mid.status_code}"})
                    continue
                mid_bytes = r_mid.content
                cached_mid.write_bytes(mid_bytes)

            mid_hash = sha256_bytes(mid_bytes)
            if mid_hash in seen_hashes:
                stats.duplicates += 1
                continue

            parsed_midi = parse_midi_bytes(mid_bytes)
            if len(parsed_midi.notes) < 8:
                stats.failed += 1
                errors.append({"dataset": "Mutopia Project", "item": slug, "error": "Too few guitar notes in MIDI."})
                continue

            measures, _pitches = _quantize_midi_to_measures(
                parsed_midi.notes,
                parsed_midi.ticks_per_beat,
                parsed_midi.time_sig_num,
                parsed_midi.time_sig_den,
            )
            if not measures:
                stats.failed += 1
                continue

            title = _txt("title") or slug.replace("-", " ").title()
            opus = _txt("opus")
            if opus and opus.lower() not in title.lower():
                title = f"{title} ({opus})"
            composer = _humanize_composer(_txt("composer"))
            style = _txt("style") or "Classical"
            maintainer = _txt("maintainer") or "Mutopia Project Contributors"
            mutopia_id = _txt("id")

            attribution = f"{composer} · Typeset by {maintainer} via Mutopia Project ({mutopia_id or slug})"
            rights_text = f"{lic_check.spdx} — {attribution}"

            xml_text = build_guitar_musicxml(
                title=title,
                composer=composer,
                rights=rights_text,
                tempo_bpm=parsed_midi.tempo_bpm,
                time_sig_num=parsed_midi.time_sig_num,
                time_sig_den=parsed_midi.time_sig_den,
                key_fifths=parsed_midi.key_fifths,
                measures=measures,
                part_name="Classical Guitar",
                midi_program=25,
                tuning_high_to_low=STANDARD_GUITAR_TUNING_HIGH_TO_LOW,
            )
            xml_bytes = xml_text.encode("utf-8")

            score_id = f"mutopia-{re.sub(r'[^a-z0-9]+', '-', slug.lower()).strip('-')}"
            out_file = output_scores_dir / f"{score_id}.musicxml"
            if not dry_run:
                out_file.write_bytes(xml_bytes)

            all_tab_groups = [slot.notes for m in measures for slot in m if slot.notes]
            approx_duration = max(
                5,
                round(
                    len(measures)
                    * parsed_midi.time_sig_num
                    * (4 / max(1, parsed_midi.time_sig_den))
                    * (60.0 / parsed_midi.tempo_bpm)
                ),
            )
            difficulty, techniques = estimate_difficulty(
                tempo_bpm=parsed_midi.tempo_bpm,
                duration_seconds=approx_duration,
                note_groups=all_tab_groups,
            )

            seen_hashes.add(mid_hash)
            stats.imported += 1

            entries.append(
                ScoreCatalogEntry(
                    id=score_id,
                    dataset="Mutopia Project",
                    title=title,
                    artist=composer,
                    composer=composer,
                    genre="Classical Guitar" if style.lower() == "classical" else style,
                    musicalKey=fifths_to_key_name(parsed_midi.key_fifths, parsed_midi.key_mode),
                    tempo=parsed_midi.tempo_bpm,
                    durationSeconds=approx_duration,
                    timeSignature=f"{parsed_midi.time_sig_num}/{parsed_midi.time_sig_den}",
                    difficulty=difficulty,
                    instruments=["Classical Guitar"],
                    tuningLabel="E Standard",
                    tuningMidi=list(STANDARD_GUITAR_TUNING_HIGH_TO_LOW),
                    trackCount=1,
                    measureCount=len(measures),
                    fileFormat="musicxml",
                    fileSize=len(xml_bytes),
                    fileHash=mid_hash,
                    scoreUrl=f"catalog/scores/{score_id}.musicxml",
                    sourceUrl=rdf_url,
                    license=raw_license,
                    licenseSpdx=lic_check.spdx,
                    redistributable=lic_check.redistributable,
                    attribution=attribution,
                    importedAt=dt.datetime.now(dt.timezone.utc).isoformat(),
                    verificationStatus="verified",
                    visibility="public",
                    fingeringStatus="estimated",
                    techniques=techniques,
                    tags=["mutopia", "classical", "fingerstyle", style.lower()],
                    estimatedFields=["fingering", "difficulty"],
                )
            )
        except Exception as exc:  # noqa: BLE001
            stats.failed += 1
            errors.append({"dataset": "Mutopia Project", "item": slug, "error": str(exc)})

    return entries, stats, errors
