"""Research-only local evaluator for DadaGP Guitar Pro files.

DadaGP contains Guitar Pro files intended strictly for research and local player
compatibility testing. This importer NEVER publishes copyrighted files to the public
library; all entries are quarantined as visibility='research_only', redistributable=False.
"""
from __future__ import annotations

import datetime as dt
import re
from pathlib import Path

from pipeline.difficulty import sha256_bytes
from pipeline.models import ImportDatasetStats, ScoreCatalogEntry

GP_EXTENSIONS = {".gp3", ".gp4", ".gp5", ".gpx", ".gp"}


def evaluate_dadagp_local(
    *,
    source_dir: Path | None,
    seen_hashes: set[str],
    limit: int = 50,
) -> tuple[list[ScoreCatalogEntry], ImportDatasetStats, list[dict]]:
    """Index local DadaGP Guitar Pro files strictly as research-only (never public)."""
    stats = ImportDatasetStats(
        dataset="DadaGP (Research-Only)",
        sourceUrl="https://github.com/dada-bots/dadaGP",
        licensePolicy="Research-Only · Copyrighted compositions NOT redistributed publicly",
        visibility="research_only",
        notes=(
            "Evaluated exclusively for local alphaTab Guitar Pro compatibility testing. "
            "Pass --source-dir /path/to/DadaGP locally to audit compatibility without public redistribution."
        ),
    )
    entries: list[ScoreCatalogEntry] = []
    errors: list[dict] = []

    if source_dir is None or not source_dir.exists():
        return entries, stats, errors

    for path in sorted(source_dir.rglob("*")):
        if len(entries) >= limit:
            break
        if not path.is_file() or path.suffix.lower() not in GP_EXTENSIONS:
            continue

        try:
            raw = path.read_bytes()
            if len(raw) < 32:
                stats.failed += 1
                continue
            file_hash = sha256_bytes(raw)
            if file_hash in seen_hashes:
                stats.duplicates += 1
                continue

            seen_hashes.add(file_hash)
            stats.pendingReview += 1
            slug = re.sub(r"[^a-z0-9]+", "-", path.stem.lower()).strip("-")
            entries.append(
                ScoreCatalogEntry(
                    id=f"dadagp-research-{slug}-{file_hash[:6]}",
                    dataset="DadaGP (Research-Only)",
                    title=path.stem,
                    artist=path.parent.name or "Unknown Artist",
                    composer="Unknown",
                    genre="Research Corpus",
                    musicalKey="Unknown",
                    tempo=120,
                    durationSeconds=0,
                    timeSignature="4/4",
                    difficulty="Intermediate",
                    instruments=["Guitar"],
                    tuningLabel="Unknown",
                    tuningMidi=[],
                    trackCount=1,
                    measureCount=0,
                    fileFormat=path.suffix.lower().lstrip("."),
                    fileSize=len(raw),
                    fileHash=file_hash,
                    scoreUrl="",  # Never copied into public/
                    sourceUrl="https://github.com/dada-bots/dadaGP",
                    license="Research-Only (Unverified Underlying Composition Rights)",
                    licenseSpdx="RESEARCH-ONLY",
                    redistributable=False,
                    attribution="DadaGP Research Corpus — Local compatibility test only",
                    importedAt=dt.datetime.now(dt.timezone.utc).isoformat(),
                    verificationStatus="research_only",
                    visibility="research_only",
                    fingeringStatus="verified",
                    tags=["dadagp", "research-only"],
                    estimatedFields=["tempo", "difficulty"],
                )
            )
        except Exception as exc:  # noqa: BLE001
            stats.failed += 1
            errors.append({"dataset": "DadaGP", "item": path.name, "error": str(exc)})

    return entries, stats, errors
