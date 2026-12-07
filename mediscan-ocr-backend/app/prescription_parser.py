from __future__ import annotations

import re
from dataclasses import dataclass

STRENGTH = re.compile(r"\b\d+(?:\.\d+)?\s?(?:mg|mcg|µg|g|ml|iu|%)(?![a-z])", re.IGNORECASE)
DOSAGE = re.compile(
    r"\b\d+(?:\.\d+)?\s*(?:tabs?|tablets?|caps?|capsules?|drops?|puffs?|sachets?|teaspoons?|spoons?)\b",
    re.IGNORECASE,
)
FREQUENCY = re.compile(
    r"\b(?:\d-\d-\d(?:-\d)?|once daily|twice daily|thrice daily|once a day|twice a day"
    r"|three times (?:a|per) day|four times (?:a|per) day|od|bd|tds|qid|hs|sos|prn)\b",
    re.IGNORECASE,
)
DURATION = re.compile(r"\b(?:for\s+)?\d+\s*(?:days?|weeks?|months?)\b", re.IGNORECASE)
INSTRUCTION = re.compile(
    r"\b(?:after food|before food|with food|with water|on empty stomach|at bedtime|after meals|before meals)\b",
    re.IGNORECASE,
)
LEADING_MARKER = re.compile(r"^\s*(?:\d+[.)]|[-*•])\s*")
NAME_SEPARATORS = " -–:,;|"


@dataclass(frozen=True)
class ParsedMedicine:
    medicine_name: str | None
    strength: str | None
    dosage_as_written: str | None
    frequency_as_written: str | None
    duration: str | None
    doctor_instructions: str | None


def parse_medicine_line(text: str) -> ParsedMedicine | None:
    strength = STRENGTH.search(text)
    dosage = DOSAGE.search(text)
    frequency = FREQUENCY.search(text)
    duration = DURATION.search(text)
    if not any((strength, frequency, duration)):
        return None

    name_end = min(match.start() for match in (strength, dosage, frequency, duration) if match)
    return ParsedMedicine(
        medicine_name=_clean_name(text[:name_end]),
        strength=_matched_text(strength),
        dosage_as_written=_matched_text(dosage),
        frequency_as_written=_matched_text(frequency),
        duration=_matched_text(duration),
        doctor_instructions=_matched_text(INSTRUCTION.search(text)),
    )


def _clean_name(part: str) -> str | None:
    cleaned = LEADING_MARKER.sub("", part).strip().strip(NAME_SEPARATORS)
    return cleaned or None


def _matched_text(match: re.Match[str] | None) -> str | None:
    return match.group(0).strip() if match else None
