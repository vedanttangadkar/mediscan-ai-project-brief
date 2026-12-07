from __future__ import annotations

import csv
import difflib
import re
from dataclasses import dataclass
from pathlib import Path

EXACT_MATCH_SCORE = 1.0
CANDIDATE_MATCH_SCORE = 0.75
AMBIGUITY_MARGIN = 0.05
SUGGESTION_LIMIT = 3


@dataclass(frozen=True)
class MedicineEntry:
    brand_name: str
    generic_name: str
    active_ingredient: str
    strengths: tuple[str, ...]


@dataclass(frozen=True)
class MedicineMatch:
    level: str
    entry: MedicineEntry | None
    suggestions: tuple[str, ...]


def normalize_name(value: str) -> str:
    return re.sub(r"[^a-z0-9]", "", value.lower())


def load_medicine_database(path: str | None) -> tuple[MedicineEntry, ...]:
    if not path or not Path(path).is_file():
        return ()
    with open(path, newline="", encoding="utf-8") as handle:
        return tuple(_entry_from_row(row) for row in csv.DictReader(handle))


def match_medicine(name: str | None, strength: str | None, database: tuple[MedicineEntry, ...]) -> MedicineMatch:
    key = normalize_name(name or "")
    if not key or not database:
        return MedicineMatch("low", None, ())

    scored = sorted(
        ((_similarity(key, entry), entry) for entry in database),
        key=lambda item: item[0],
        reverse=True,
    )
    best_score, best = scored[0]
    if best_score < CANDIDATE_MATCH_SCORE:
        return MedicineMatch("low", None, ())

    suggestions = tuple(
        entry.brand_name for score, entry in scored[:SUGGESTION_LIMIT] if score >= CANDIDATE_MATCH_SCORE
    )
    runner_up = scored[1][0] if len(scored) > 1 else 0.0
    ambiguous = runner_up >= CANDIDATE_MATCH_SCORE and best_score - runner_up < AMBIGUITY_MARGIN
    if best_score >= EXACT_MATCH_SCORE and not ambiguous and _strength_listed(strength, best):
        return MedicineMatch("high", best, suggestions)
    return MedicineMatch("medium", best, suggestions)


def _entry_from_row(row: dict[str, str]) -> MedicineEntry:
    return MedicineEntry(
        brand_name=row["brand_name"].strip(),
        generic_name=row["generic_name"].strip(),
        active_ingredient=row["active_ingredient"].strip(),
        strengths=tuple(strength.strip() for strength in row["strengths"].split("|") if strength.strip()),
    )


def _similarity(key: str, entry: MedicineEntry) -> float:
    return max(
        difflib.SequenceMatcher(None, key, normalize_name(name)).ratio()
        for name in (entry.brand_name, entry.generic_name)
    )


def _strength_listed(strength: str | None, entry: MedicineEntry) -> bool:
    if not strength:
        return False
    wanted = normalize_name(strength)
    return any(normalize_name(listed) == wanted for listed in entry.strengths)
