"""Strict open-content license verification and quarantine policy."""
from __future__ import annotations

from dataclasses import dataclass

ALLOWED_PUBLIC_LICENSES: dict[str, tuple[str, bool]] = {
    "public domain": ("Public Domain", True),
    "public domain mark": ("PDM-1.0", True),
    "cc0": ("CC0-1.0", True),
    "cc0-1.0": ("CC0-1.0", True),
    "cc-by": ("CC-BY-4.0", True),
    "cc-by-3.0": ("CC-BY-3.0", True),
    "cc-by-4.0": ("CC-BY-4.0", True),
    "creative commons attribution 3.0": ("CC-BY-3.0", True),
    "creative commons attribution 4.0": ("CC-BY-4.0", True),
    "cc-by-sa": ("CC-BY-SA-4.0", True),
    "cc-by-sa-3.0": ("CC-BY-SA-3.0", True),
    "cc-by-sa-4.0": ("CC-BY-SA-4.0", True),
    "creative commons attribution-sharealike 3.0": ("CC-BY-SA-3.0", True),
    "creative commons attribution-sharealike 4.0": ("CC-BY-SA-4.0", True),
    "mit": ("MIT", True),
}

DISALLOWED_MARKERS = (
    "all rights reserved",
    "non-commercial",
    "noncommercial",
    "nc-",
    "-nc",
    "no-derivatives",
    "-nd",
    "proprietary",
)


@dataclass
class LicenseCheckResult:
    approved: bool
    spdx: str
    redistributable: bool
    reason: str


def verify_license(
    raw_license: str | None,
    has_conflict: bool = False,
    copyright_text: str | None = None,
) -> LicenseCheckResult:
    """Verify whether a score is legally approved for public distribution."""
    if has_conflict:
        return LicenseCheckResult(
            approved=False,
            spdx="CONFLICT",
            redistributable=False,
            reason="Dataset flagged internal metadata license conflict.",
        )

    if not raw_license or not raw_license.strip():
        return LicenseCheckResult(
            approved=False,
            spdx="UNKNOWN",
            redistributable=False,
            reason="Missing explicit license declaration.",
        )

    lower_lic = raw_license.strip().lower()
    lower_copy = (copyright_text or "").strip().lower()

    for marker in DISALLOWED_MARKERS:
        if marker in lower_lic:
            return LicenseCheckResult(
                approved=False,
                spdx="RESTRICTED",
                redistributable=False,
                reason=f"License contains disallowed restriction ({marker}).",
            )
        if marker in lower_copy and "public domain" not in lower_lic and "cc0" not in lower_lic:
            return LicenseCheckResult(
                approved=False,
                spdx="CONFLICT",
                redistributable=False,
                reason=f"Internal copyright text conflicts with open license ({marker}).",
            )

    for key, (spdx, redist) in ALLOWED_PUBLIC_LICENSES.items():
        if key in lower_lic:
            return LicenseCheckResult(
                approved=True,
                spdx=spdx,
                redistributable=redist,
                reason="Verified open/public-domain license.",
            )

    return LicenseCheckResult(
        approved=False,
        spdx="UNVERIFIED",
        redistributable=False,
        reason=f"License '{raw_license}' is not on the verified redistribution allowlist.",
    )
