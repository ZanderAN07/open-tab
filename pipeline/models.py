"""Unified music metadata schema distinguishing verified vs estimated metadata."""
from __future__ import annotations

from dataclasses import asdict, dataclass, field
from typing import Literal

VerificationStatus = Literal["verified", "pending_review", "rejected", "research_only"]
Visibility = Literal["public", "private", "research_only", "unverified"]
FingeringStatus = Literal["verified", "estimated", "none"]
DifficultyLevel = Literal["Beginner", "Intermediate", "Advanced"]


@dataclass
class ScoreCatalogEntry:
    id: str
    dataset: str
    title: str
    artist: str
    composer: str
    genre: str
    musicalKey: str
    tempo: int
    durationSeconds: int
    timeSignature: str
    difficulty: DifficultyLevel
    instruments: list[str]
    tuningLabel: str
    tuningMidi: list[int]
    trackCount: int
    measureCount: int
    fileFormat: str
    fileSize: int
    fileHash: str
    scoreUrl: str
    sourceUrl: str
    license: str
    licenseSpdx: str
    redistributable: bool
    attribution: str
    importedAt: str
    verificationStatus: VerificationStatus
    visibility: Visibility
    fingeringStatus: FingeringStatus
    techniques: list[str] = field(default_factory=list)
    tags: list[str] = field(default_factory=list)
    estimatedFields: list[str] = field(default_factory=list)

    def to_dict(self) -> dict:
        return asdict(self)


@dataclass
class ImportDatasetStats:
    dataset: str
    sourceUrl: str
    licensePolicy: str
    visibility: Visibility
    imported: int = 0
    duplicates: int = 0
    failed: int = 0
    licenseConflicts: int = 0
    pendingReview: int = 0
    notes: str = ""

    def to_dict(self) -> dict:
        return asdict(self)
