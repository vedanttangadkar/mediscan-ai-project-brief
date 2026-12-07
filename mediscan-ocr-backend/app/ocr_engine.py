from __future__ import annotations

import base64
import logging
import threading
from dataclasses import dataclass
from statistics import mean

import cv2
import numpy as np

from app.handwriting_engine import read_handwritten_lines
from app.image_processor import extract_pdf_text, prepare_page, render_pdf_pages
from app.medicine_matcher import MedicineMatch, match_medicine
from app.prescription_parser import ParsedMedicine, parse_medicine_line

logger = logging.getLogger(__name__)

PADDLE_ACCEPTED_CONFIDENCE = 0.80
HANDWRITING_TRIGGER_CONFIDENCE = 0.60
RELIABLE_LINE_CONFIDENCE = 0.70
DISCLAIMER = (
    "OCR confidence is not proof of medical correctness. "
    "Confirm every medicine with your pharmacist or doctor."
)

_engine_lock = threading.Lock()
_paddle_engine = None
_easyocr_reader = None


class RecognitionUnavailable(RuntimeError):
    pass


@dataclass
class RecognizedLine:
    text: str
    confidence: float
    engine: str
    crop: np.ndarray | None


@dataclass
class DocumentReading:
    document_type: str
    lines: list[RecognizedLine]


def analyze_prescription(
    data: bytes,
    mime_type: str,
    filename: str,
    request_verification: bool,
    database: tuple,
) -> dict:
    reading = _read_document(data, mime_type, filename)
    warnings: list[str] = []
    if not reading.lines:
        warnings.append("No text could be read from this document.")
    if not database:
        warnings.append("The verified medicine database is not configured, so no medicine names were matched.")

    medicines = []
    for line in reading.lines:
        fields = parse_medicine_line(line.text)
        if fields is None:
            continue
        match = match_medicine(fields.medicine_name, fields.strength, database)
        medicines.append(_medicine_payload(fields, line, match, request_verification))

    if reading.lines and not medicines:
        warnings.append("No medicine lines were recognized.")

    return {
        "documentType": reading.document_type,
        "medicines": medicines,
        "warnings": warnings,
        "disclaimer": DISCLAIMER,
    }


def _read_document(data: bytes, mime_type: str, filename: str) -> DocumentReading:
    if mime_type == "application/pdf":
        selectable_text = extract_pdf_text(data)
        if selectable_text:
            lines = [
                RecognizedLine(text=line.strip(), confidence=1.0, engine="pdf_text", crop=None)
                for line in selectable_text.splitlines()
                if line.strip()
            ]
            return DocumentReading("pdf_text", lines)
        page_images = render_pdf_pages(data)
        document_type: str | None = "pdf_scan"
    else:
        page_images = [data]
        document_type = "screenshot" if _looks_like_screenshot(filename) else None

    lines: list[RecognizedLine] = []
    used_handwriting = False
    for page_bytes in page_images:
        page = prepare_page(page_bytes)
        page_lines = [_read_printed_line(crop) for crop in page.lines]
        if _average_confidence(page_lines) < HANDWRITING_TRIGGER_CONFIDENCE:
            handwritten = read_handwritten_lines(list(page.lines))
            page_lines = [
                RecognizedLine(text=text, confidence=confidence, engine="trocr", crop=crop)
                for (text, confidence), crop in zip(handwritten, page.lines)
            ]
            used_handwriting = True
        lines.extend(page_lines)

    if document_type is None:
        document_type = "handwritten" if used_handwriting else "printed"
    return DocumentReading(document_type, lines)


def _read_printed_line(crop: np.ndarray) -> RecognizedLine:
    image = cv2.cvtColor(crop, cv2.COLOR_GRAY2BGR)
    best: tuple[str, str, float] | None = None

    with _engine_lock:
        for name, run in (("paddleocr", _run_paddle), ("easyocr", _run_easyocr)):
            try:
                text, confidence = run(image)
            except ImportError:
                continue
            if best is None or confidence > best[2]:
                best = (name, text, confidence)
            if name == "paddleocr" and text and confidence >= PADDLE_ACCEPTED_CONFIDENCE:
                break

    if best is None:
        raise RecognitionUnavailable("No printed-text OCR engine is installed on this server.")
    engine, text, confidence = best
    return RecognizedLine(text=text, confidence=confidence, engine=engine, crop=crop)


def _get_paddle_engine():
    global _paddle_engine
    if _paddle_engine is None:
        from paddleocr import PaddleOCR

        _paddle_engine = PaddleOCR(use_angle_cls=True, lang="en", show_log=False)
    return _paddle_engine


def _get_easyocr_reader():
    global _easyocr_reader
    if _easyocr_reader is None:
        import easyocr

        _easyocr_reader = easyocr.Reader(["en"], gpu=False)
    return _easyocr_reader


def _run_paddle(image: np.ndarray) -> tuple[str, float]:
    result = _get_paddle_engine().ocr(image, cls=True)
    pieces = [(text, float(confidence)) for page in (result or []) for _box, (text, confidence) in (page or [])]
    return _summarize(pieces)


def _run_easyocr(image: np.ndarray) -> tuple[str, float]:
    results = _get_easyocr_reader().readtext(image, detail=1, paragraph=False)
    return _summarize([(text, float(confidence)) for _box, text, confidence in results])


def _summarize(pieces: list[tuple[str, float]]) -> tuple[str, float]:
    texts = [text.strip() for text, _ in pieces if text.strip()]
    if not texts:
        return "", 0.0
    return " ".join(texts), mean(confidence for _, confidence in pieces)


def _average_confidence(lines: list[RecognizedLine]) -> float:
    confidences = [line.confidence for line in lines if line.text]
    return mean(confidences) if confidences else 0.0


def _looks_like_screenshot(filename: str) -> bool:
    name = filename.lower()
    return "screenshot" in name or "screen shot" in name or "screen_shot" in name


def _confidence_level(reliable: bool, match: MedicineMatch) -> str:
    if not reliable:
        return "low"
    return {"high": "high", "medium": "medium"}.get(match.level, "low")


def _uncertain_fields(values: dict[str, str | None], reliable: bool, match: MedicineMatch) -> list[str]:
    uncertain = []
    if values["medicineName"] is None or match.level != "high" or not reliable:
        uncertain.append("medicineName")
    if not reliable:
        uncertain.extend(
            field for field, value in values.items() if value is not None and field != "medicineName"
        )
    return uncertain


def _encode_crop(crop: np.ndarray | None) -> str | None:
    if crop is None:
        return None
    ok, buffer = cv2.imencode(".png", crop)
    if not ok:
        return None
    return "data:image/png;base64," + base64.b64encode(buffer.tobytes()).decode("ascii")


def _medicine_payload(
    fields: ParsedMedicine,
    line: RecognizedLine,
    match: MedicineMatch,
    request_verification: bool,
) -> dict:
    reliable = line.confidence >= RELIABLE_LINE_CONFIDENCE
    verified_entry = match.entry if match.level == "high" and reliable else None
    values: dict[str, str | None] = {
        "medicineName": fields.medicine_name,
        "activeIngredient": verified_entry.active_ingredient if verified_entry else None,
        "strength": fields.strength,
        "dosageAsWritten": fields.dosage_as_written,
        "frequencyAsWritten": fields.frequency_as_written,
        "duration": fields.duration,
        "doctorInstructions": fields.doctor_instructions,
    }
    level = _confidence_level(reliable, match)
    return {
        **values,
        "ocrConfidence": round(line.confidence, 2),
        "confidenceLevel": level,
        "verificationStatus": "requested" if request_verification else "not_requested",
        "uncertainFields": _uncertain_fields(values, reliable, match),
        "suggestedMatches": list(match.suggestions),
        "sourceLineImage": _encode_crop(line.crop) if level != "high" else None,
    }
