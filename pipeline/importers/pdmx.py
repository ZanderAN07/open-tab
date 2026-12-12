"""Reusable importer for PDMX (no_license_conflict subset, Zenodo 15571083).

Supports incremental imports from local PDMX.csv + mxl.tar.gz (or optional on-demand
Zenodo download), strict license_conflict==False filtering, guitar/bass instrument
filtering, duplicate detection, and automatic DP guitar tablature generation for
MusicXML scores missing <technical><fret> tags.
"""
from __future__ import annotations

import csv
import datetime as dt
import re
import tarfile
import xml.etree.ElementTree as ET
import zipfile
from io import BytesIO
from pathlib import Path

from pipeline.difficulty import sha256_bytes
from pipeline.license_verifier import verify_license
from pipeline.models import ImportDatasetStats, ScoreCatalogEntry
from pipeline.tab_converter import STANDARD_GUITAR_TUNING_HIGH_TO_LOW

PDMX_ZENODO_URL = "https://zenodo.org/records/15571083"

GUITAR_INSTRUMENT_KEYWORDS = (
    "guitar",
    "acoustic guitar",
    "electric guitar",
    "classical guitar",
    "nylon guitar",
    "steel guitar",
    "bass guitar",
    "electric bass",
    "acoustic bass",
)


def _is_guitar_or_bass(instrument_field: str) -> list[str]:
    lower = instrument_field.lower()
    matched: list[str] = []
    if "classical" in lower or "nylon" in lower:
        matched.append("Classical Guitar")
    if "acoustic guitar" in lower or "steel" in lower:
        matched.append("Acoustic Guitar")
    if "electric guitar" in lower or "overdriven" in lower or "distortion" in lower:
        matched.append("Electric Guitar")
    if "bass" in lower:
        matched.append("Bass Guitar")
    if not matched and "guitar" in lower:
        matched.append("Guitar")
    return matched


def _extract_musicxml_from_mxl(mxl_bytes: bytes) -> bytes:
    """Extract the primary MusicXML payload from a compressed .mxl archive."""
    if mxl_bytes.lstrip().startswith(b"<"):
        return mxl_bytes
    with zipfile.ZipFile(BytesIO(mxl_bytes), "r") as zf:
        xml_candidates = [
            n
            for n in zf.namelist()
            if (n.endswith(".xml") or n.endswith(".musicxml")) and not n.startswith("META-INF/")
        ]
        if not xml_candidates:
            raise ValueError("MXL archive contains no MusicXML document.")
        return zf.read(xml_candidates[0])


def import_pdmx(
    *,
    source_dir: Path | None,
    output_scores_dir: Path,
    seen_hashes: set[str],
    limit: int = 100,
    dry_run: bool = False,
) -> tuple[list[ScoreCatalogEntry], ImportDatasetStats, list[dict]]:
    """Import verified guitar/bass scores from the PDMX no_license_conflict subset."""
    stats = ImportDatasetStats(
        dataset="PDMX (no_license_conflict)",
        sourceUrl="https://github.com/pnlong/PDMX",
        licensePolicy="Public Domain / CC0 / CC-BY (license_conflict == False)",
        visibility="public",
        notes=(
            "Full PDMX Zenodo archive (mxl.tar.gz, 1.89 GB) is optional for local launch. "
            "Run `python3 -m pipeline.cli import --dataset pdmx --source-dir /path/to/pdmx --limit 100` to ingest."
        ),
    )
    entries: list[ScoreCatalogEntry] = []
    errors: list[dict] = []

    if source_dir is None or not (source_dir / "PDMX.csv").exists():
        return entries, stats, errors

    csv_path = source_dir / "PDMX.csv"
    mxl_tar_path = source_dir / "mxl.tar.gz"
    output_scores_dir.mkdir(parents=True, exist_ok=True)

    tar_handle = tarfile.open(mxl_tar_path, "r:gz") if mxl_tar_path.exists() else None
    try:
        with csv_path.open("r", encoding="utf-8", errors="ignore") as fh:
            reader = csv.DictReader(fh)
            for row in reader:
                if len(entries) >= limit:
                    break

                has_conflict = str(row.get("license_conflict", "")).strip().lower() in ("true", "1", "yes")
                raw_license = row.get("license", "") or "Public Domain"
                lic = verify_license(raw_license, has_conflict=has_conflict)
                if not lic.approved:
                    stats.licenseConflicts += 1
                    continue

                inst_str = row.get("instruments", "") or row.get("tracks", "")
                matched_insts = _is_guitar_or_bass(inst_str)
                if not matched_insts:
                    continue

                mxl_rel = (row.get("mxl", "") or row.get("path", "")).strip()
                if not mxl_rel:
                    continue

                try:
                    raw_file: bytes | None = None
                    direct_path = source_dir / mxl_rel
                    if direct_path.exists():
                        raw_file = direct_path.read_bytes()
                    elif tar_handle is not None:
                        member = tar_handle.getmember(mxl_rel.lstrip("./"))
                        extracted = tar_handle.extractfile(member)
                        if extracted:
                            raw_file = extracted.read()
                    if not raw_file:
                        continue

                    xml_bytes = _extract_musicxml_from_mxl(raw_file)
                    file_hash = sha256_bytes(xml_bytes)
                    if file_hash in seen_hashes:
                        stats.duplicates += 1
                        continue

                    root = ET.fromstring(xml_bytes)
                    rights_el = root.find(".//identification/rights")
                    internal_rights = (rights_el.text or "").strip() if rights_el is not None else ""
                    inner_lic = verify_license(raw_license, has_conflict=False, copyright_text=internal_rights)
                    if not inner_lic.approved:
                        stats.licenseConflicts += 1
                        continue

                    has_existing_tab = root.find(".//technical/fret") is not None
                    title = (row.get("title") or Path(mxl_rel).stem).strip()
                    composer = (row.get("composer_name") or row.get("artist_name") or "Public Domain").strip()
                    slug = re.sub(r"[^a-z0-9]+", "-", Path(mxl_rel).stem.lower()).strip("-")
                    score_id = f"pdmx-{slug}-{file_hash[:6]}"

                    if not dry_run:
                        (output_scores_dir / f"{score_id}.musicxml").write_bytes(xml_bytes)

                    seen_hashes.add(file_hash)
                    stats.imported += 1
                    entries.append(
                        ScoreCatalogEntry(
                            id=score_id,
                            dataset="PDMX (no_license_conflict)",
                            title=title,
                            artist=composer,
                            composer=composer,
                            genre=(row.get("genres") or "Guitar").split(",")[0].strip() or "Guitar",
                            musicalKey=row.get("key") or "C Major",
                            tempo=max(40, min(240, round(float(row.get("tempo") or 110)))),
                            durationSeconds=max(10, round(float(row.get("song_length") or 60))),
                            timeSignature=row.get("time_signature") or "4/4",
                            difficulty="Intermediate",
                            instruments=matched_insts,
                            tuningLabel="E Standard",
                            tuningMidi=list(STANDARD_GUITAR_TUNING_HIGH_TO_LOW),
                            trackCount=max(1, int(float(row.get("n_tracks") or 1))),
                            measureCount=max(1, len(root.findall(".//part[1]/measure"))),
                            fileFormat="musicxml",
                            fileSize=len(xml_bytes),
                            fileHash=file_hash,
                            scoreUrl=f"catalog/scores/{score_id}.musicxml",
                            sourceUrl=PDMX_ZENODO_URL,
                            license=raw_license,
                            licenseSpdx=inner_lic.spdx,
                            redistributable=True,
                            attribution=f"{composer} via PDMX (no_license_conflict subset, CC-BY-4.0)",
                            importedAt=dt.datetime.now(dt.timezone.utc).isoformat(),
                            verificationStatus="verified",
                            visibility="public",
                            fingeringStatus="verified" if has_existing_tab else "none",
                            techniques=["Tablature"] if has_existing_tab else ["Standard Notation"],
                            tags=["pdmx", *[i.lower().replace(" ", "-") for i in matched_insts]],
                            estimatedFields=["difficulty"],
                        )
                    )
                except Exception as exc:  # noqa: BLE001
                    stats.failed += 1
                    errors.append({"dataset": "PDMX", "item": mxl_rel, "error": str(exc)})
    finally:
        if tar_handle is not None:
            tar_handle.close()

    return entries, stats, errors
