"""Command-line orchestrator for OpenTab's open music dataset import pipeline.

Supports:
  - Incremental / resumable imports (--resume)
  - Configurable import limits (--limit)
  - Dry-run verification (--dry-run)
  - Multi-dataset orchestration (mutopia, guitarset, pdmx, dadagp, chords-db, originals)
  - Automatic split catalog index & management report generation
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
from pathlib import Path

from pipeline.difficulty import sha256_bytes
from pipeline.importers.chords_db import import_chords_db
from pipeline.importers.dadagp import evaluate_dadagp_local
from pipeline.importers.guitarset import import_guitarset
from pipeline.importers.mutopia import import_mutopia_guitar
from pipeline.importers.pdmx import import_pdmx
from pipeline.models import ImportDatasetStats, ScoreCatalogEntry

REPO_ROOT = Path(__file__).resolve().parent.parent
PUBLIC_CATALOG_DIR = REPO_ROOT / "public" / "catalog"
PUBLIC_SCORES_DIR = PUBLIC_CATALOG_DIR / "scores"
PUBLIC_CHORDS_PATH = REPO_ROOT / "public" / "data" / "chords-db.json"
CACHE_DIR = REPO_ROOT / ".pipeline-cache"


def _bundled_originals() -> tuple[list[ScoreCatalogEntry], ImportDatasetStats]:
    """Index OpenTab's 4 original CC0-1.0 compositions alongside imported datasets."""
    samples_dir = REPO_ROOT / "public" / "samples"
    specs = [
        {
            "id": "bundled-emerald-drive",
            "file": "emerald-drive.gp",
            "format": "gp",
            "title": "Emerald Drive",
            "artist": "OpenTab Originals",
            "composer": "OpenTab Originals",
            "genre": "Modern Rock",
            "key": "D Minor",
            "tempo": 124,
            "duration": 15,
            "difficulty": "Intermediate",
            "instruments": ["Electric Guitar", "Bass Guitar", "Drums"],
            "tuning": "Drop D",
            "tuningMidi": [64, 59, 55, 50, 45, 38],
            "tracks": 4,
            "measures": 8,
            "techniques": ["Palm Muting", "Hammer-On", "Pull-Off", "Slide", "Bend", "Vibrato"],
            "tags": ["rock", "drop-d", "riff", "electric-guitar", "bass-guitar"],
        },
        {
            "id": "bundled-midnight-arpeggio",
            "file": "midnight-arpeggio.gp",
            "format": "gp",
            "title": "Midnight Arpeggio",
            "artist": "OpenTab Originals",
            "composer": "OpenTab Originals",
            "genre": "Acoustic Fingerstyle",
            "key": "E Minor",
            "tempo": 92,
            "duration": 21,
            "difficulty": "Beginner",
            "instruments": ["Acoustic Guitar", "Bass Guitar"],
            "tuning": "E Standard",
            "tuningMidi": [64, 59, 55, 50, 45, 40],
            "tracks": 2,
            "measures": 8,
            "techniques": ["Arpeggio", "Fingerstyle", "Hammer-On", "Pull-Off", "Slide"],
            "tags": ["acoustic", "fingerstyle", "beginner", "bass-guitar"],
        },
        {
            "id": "bundled-velvet-groove",
            "file": "velvet-groove.gp",
            "format": "gp",
            "title": "Velvet Groove",
            "artist": "OpenTab Originals",
            "composer": "OpenTab Originals",
            "genre": "Neo-Soul / Blues",
            "key": "A Minor",
            "tempo": 104,
            "duration": 18,
            "difficulty": "Intermediate",
            "instruments": ["Electric Guitar", "Bass Guitar", "Drums"],
            "tuning": "E Standard",
            "tuningMidi": [64, 59, 55, 50, 45, 40],
            "tracks": 3,
            "measures": 8,
            "techniques": ["Double Stops", "Hammer-On", "Pull-Off", "Slide", "Bend", "Vibrato"],
            "tags": ["soul", "blues", "groove", "electric-guitar", "bass-guitar"],
        },
        {
            "id": "bundled-autumn-etude",
            "file": "autumn-etude.musicxml",
            "format": "musicxml",
            "title": "Autumn Etude",
            "artist": "OpenTab Originals",
            "composer": "OpenTab Originals",
            "genre": "Classical Guitar",
            "key": "A Minor",
            "tempo": 100,
            "duration": 10,
            "difficulty": "Beginner",
            "instruments": ["Classical Guitar"],
            "tuning": "E Standard",
            "tuningMidi": [64, 59, 55, 50, 45, 40],
            "tracks": 1,
            "measures": 4,
            "techniques": ["Arpeggio", "Fingerstyle"],
            "tags": ["classical", "beginner", "practice-exercise"],
        },
    ]

    entries: list[ScoreCatalogEntry] = []
    for s in specs:
        fpath = samples_dir / s["file"]
        raw = fpath.read_bytes() if fpath.exists() else b""
        entries.append(
            ScoreCatalogEntry(
                id=s["id"],
                dataset="OpenTab Originals",
                title=s["title"],
                artist=s["artist"],
                composer=s["composer"],
                genre=s["genre"],
                musicalKey=s["key"],
                tempo=s["tempo"],
                durationSeconds=s["duration"],
                timeSignature="4/4",
                difficulty=s["difficulty"],
                instruments=s["instruments"],
                tuningLabel=s["tuning"],
                tuningMidi=s["tuningMidi"],
                trackCount=s["tracks"],
                measureCount=s["measures"],
                fileFormat=s["format"],
                fileSize=len(raw),
                fileHash=sha256_bytes(raw),
                scoreUrl=f"samples/{s['file']}",
                sourceUrl="https://github.com/opentab/opentab",
                license="CC0-1.0 Public Domain",
                licenseSpdx="CC0-1.0",
                redistributable=True,
                attribution="Original CC0-1.0 composition created for OpenTab",
                importedAt="2026-12-11T00:00:00+00:00",
                verificationStatus="verified",
                visibility="public",
                fingeringStatus="verified",
                techniques=s["techniques"],
                tags=s["tags"],
                estimatedFields=[],
            )
        )

    stats = ImportDatasetStats(
        dataset="OpenTab Originals",
        sourceUrl="https://github.com/opentab/opentab",
        licensePolicy="CC0-1.0 Public Domain",
        visibility="public",
        imported=len(entries),
        notes="Original multi-track Guitar Pro & MusicXML studies bundled directly with OpenTab.",
    )
    return entries, stats


def run_import(args: argparse.Namespace) -> None:
    datasets = [d.strip().lower() for d in args.dataset.split(",") if d.strip()]
    if "all" in datasets:
        datasets = ["originals", "chords-db", "mutopia", "guitarset", "pdmx", "dadagp"]

    seen_hashes: set[str] = set()
    existing_entries_by_id: dict[str, dict] = {}
    index_path = PUBLIC_CATALOG_DIR / "index.json"

    if args.resume and index_path.exists():
        prev = json.loads(index_path.read_text(encoding="utf-8"))
        for item in prev.get("scores", []):
            existing_entries_by_id[item["id"]] = item
            if item.get("fileHash"):
                seen_hashes.add(item["fileHash"])

    all_entries: list[ScoreCatalogEntry] = []
    dataset_reports: list[ImportDatasetStats] = []
    all_errors: list[dict] = []
    chords_summary: dict | None = None

    if "chords-db" in datasets:
        chords_summary = import_chords_db(PUBLIC_CHORDS_PATH, CACHE_DIR, dry_run=args.dry_run)
        print(
            f"[chords-db] {chords_summary['totalChords']} chords / "
            f"{chords_summary['totalVoicings']} voicings (MIT)"
        )

    if "originals" in datasets:
        orig_entries, orig_stats = _bundled_originals()
        for e in orig_entries:
            seen_hashes.add(e.fileHash)
        all_entries.extend(orig_entries)
        dataset_reports.append(orig_stats)
        print(f"[originals] {orig_stats.imported} CC0 scores indexed")

    if "mutopia" in datasets:
        m_entries, m_stats, m_errs = import_mutopia_guitar(
            output_scores_dir=PUBLIC_SCORES_DIR,
            cache_dir=CACHE_DIR,
            seen_hashes=seen_hashes,
            limit=args.limit,
            dry_run=args.dry_run,
        )
        all_entries.extend(m_entries)
        dataset_reports.append(m_stats)
        all_errors.extend(m_errs)
        print(
            f"[mutopia] imported={m_stats.imported} dup={m_stats.duplicates} "
            f"failed={m_stats.failed} conflicts={m_stats.licenseConflicts}"
        )

    if "guitarset" in datasets:
        g_entries, g_stats, g_errs = import_guitarset(
            output_scores_dir=PUBLIC_SCORES_DIR,
            cache_dir=CACHE_DIR,
            seen_hashes=seen_hashes,
            limit=args.limit,
            dry_run=args.dry_run,
        )
        all_entries.extend(g_entries)
        dataset_reports.append(g_stats)
        all_errors.extend(g_errs)
        print(
            f"[guitarset] imported={g_stats.imported} dup={g_stats.duplicates} "
            f"failed={g_stats.failed}"
        )

    if "pdmx" in datasets:
        pdmx_dir = Path(args.pdmx_dir) if args.pdmx_dir else None
        p_entries, p_stats, p_errs = import_pdmx(
            source_dir=pdmx_dir,
            output_scores_dir=PUBLIC_SCORES_DIR,
            seen_hashes=seen_hashes,
            limit=args.limit,
            dry_run=args.dry_run,
        )
        all_entries.extend(p_entries)
        dataset_reports.append(p_stats)
        all_errors.extend(p_errs)
        print(
            f"[pdmx] imported={p_stats.imported} dup={p_stats.duplicates} "
            f"conflicts={p_stats.licenseConflicts}"
        )

    if "dadagp" in datasets:
        dada_dir = Path(args.dadagp_dir) if args.dadagp_dir else None
        d_entries, d_stats, d_errs = evaluate_dadagp_local(
            source_dir=dada_dir,
            seen_hashes=seen_hashes,
            limit=args.limit,
        )
        # Research-only entries are logged to report only, never public index.json
        dataset_reports.append(d_stats)
        all_errors.extend(d_errs)
        print(f"[dadagp] research_only={len(d_entries)} (excluded from public library)")

    # Merge new entries into existing catalog if --resume was requested
    merged_public: dict[str, dict] = dict(existing_entries_by_id)
    for entry in all_entries:
        if entry.visibility == "public" and entry.verificationStatus == "verified":
            merged_public[entry.id] = entry.to_dict()

    public_list = list(merged_public.values())

    if args.dry_run:
        print(f"[dry-run] Would write {len(public_list)} public verified scores to {index_path}")
        return

    PUBLIC_CATALOG_DIR.mkdir(parents=True, exist_ok=True)
    generated_at = dt.datetime.now(dt.timezone.utc).isoformat()

    index_payload = {
        "version": 1,
        "generatedAt": generated_at,
        "totalScores": len(public_list),
        "scores": public_list,
    }
    index_path.write_text(json.dumps(index_payload, separators=(",", ":")), encoding="utf-8")

    report_payload = {
        "version": 1,
        "generatedAt": generated_at,
        "totalPublicScores": len(public_list),
        "datasets": [r.to_dict() for r in dataset_reports],
        "chordsDb": chords_summary,
        "errorCount": len(all_errors),
        "recentErrors": all_errors[:40],
    }
    (PUBLIC_CATALOG_DIR / "report.json").write_text(
        json.dumps(report_payload, indent=2), encoding="utf-8"
    )
    print(f"[done] Wrote {len(public_list)} verified scores to {index_path}")


def main() -> None:
    parser = argparse.ArgumentParser(description="OpenTab Open Music Dataset Import Pipeline")
    sub = parser.add_subparsers(dest="command", required=True)

    imp = sub.add_parser("import", help="Import one or more open music datasets")
    imp.add_argument(
        "--dataset",
        default="all",
        help="Comma-separated datasets: all,originals,chords-db,mutopia,guitarset,pdmx,dadagp",
    )
    imp.add_argument("--limit", type=int, default=80, help="Max scores to import per dataset")
    imp.add_argument("--dry-run", action="store_true", help="Validate without writing public files")
    imp.add_argument("--resume", action="store_true", help="Merge incrementally into existing catalog")
    imp.add_argument("--pdmx-dir", default="", help="Local directory containing PDMX.csv and mxl.tar.gz")
    imp.add_argument("--dadagp-dir", default="", help="Local DadaGP folder for research-only audit")

    args = parser.parse_args()
    if args.command == "import":
        run_import(args)


if __name__ == "__main__":
    main()
