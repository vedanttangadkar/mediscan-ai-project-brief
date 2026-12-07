from __future__ import annotations

from dataclasses import dataclass

import cv2
import fitz
import numpy as np

MIN_LONG_EDGE = 1600
MAX_LONG_EDGE = 2400
MAX_SKEW_DEGREES = 15.0
MIN_SKEW_CORRECTION_DEGREES = 0.5
PDF_RENDER_DPI = 200
MIN_LINE_HEIGHT = 12
LINE_PADDING = 4
MIN_INK_PIXELS_PER_ROW = 2
REGION_MIN_AREA_RATIO = 0.001
REGION_PADDING = 10


@dataclass(frozen=True)
class PreparedPage:
    region: np.ndarray
    lines: tuple[np.ndarray, ...]


def decode_image(data: bytes) -> np.ndarray:
    image = cv2.imdecode(np.frombuffer(data, dtype=np.uint8), cv2.IMREAD_COLOR)
    if image is None:
        raise ValueError("The uploaded file could not be decoded as an image.")
    return image


def extract_pdf_text(data: bytes) -> str:
    with fitz.open(stream=data, filetype="pdf") as document:
        return "\n".join(page.get_text("text") for page in document).strip()


def render_pdf_pages(data: bytes) -> list[bytes]:
    zoom = PDF_RENDER_DPI / 72
    matrix = fitz.Matrix(zoom, zoom)
    with fitz.open(stream=data, filetype="pdf") as document:
        return [page.get_pixmap(matrix=matrix).tobytes("png") for page in document]


def prepare_page(data: bytes) -> PreparedPage:
    gray = cv2.cvtColor(decode_image(data), cv2.COLOR_BGR2GRAY)
    enhanced = _enhance(_resize(gray))
    angle = _estimate_skew_degrees(_binarize(enhanced))
    binary = _binarize(_rotate(enhanced, angle))
    x0, y0, x1, y1 = _detect_prescription_region(binary)
    region = binary[y0:y1, x0:x1]
    lines = tuple(region[start:end] for start, end in _split_lines(region)) or (region,)
    return PreparedPage(region=region, lines=lines)


def _resize(gray: np.ndarray) -> np.ndarray:
    height, width = gray.shape[:2]
    long_edge = max(height, width)
    if long_edge > MAX_LONG_EDGE:
        scale, interpolation = MAX_LONG_EDGE / long_edge, cv2.INTER_AREA
    elif long_edge < MIN_LONG_EDGE:
        scale, interpolation = MIN_LONG_EDGE / long_edge, cv2.INTER_CUBIC
    else:
        return gray
    return cv2.resize(gray, None, fx=scale, fy=scale, interpolation=interpolation)


def _enhance(gray: np.ndarray) -> np.ndarray:
    denoised = cv2.fastNlMeansDenoising(gray, None, h=10, templateWindowSize=7, searchWindowSize=21)
    contrast = cv2.createCLAHE(clipLimit=2.0, tileGridSize=(8, 8)).apply(denoised)
    blurred = cv2.GaussianBlur(contrast, (0, 0), sigmaX=3)
    return cv2.addWeighted(contrast, 1.5, blurred, -0.5, 0)


def _binarize(gray: np.ndarray) -> np.ndarray:
    return cv2.adaptiveThreshold(gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY, 31, 15)


def _estimate_skew_degrees(binary: np.ndarray) -> float:
    text_points = np.column_stack(np.where(binary == 0))[:, ::-1].astype(np.float32)
    if len(text_points) < 50:
        return 0.0
    angle = cv2.minAreaRect(text_points)[-1]
    if angle > 45:
        angle -= 90
    return float(np.clip(-angle, -MAX_SKEW_DEGREES, MAX_SKEW_DEGREES))


def _rotate(image: np.ndarray, degrees: float) -> np.ndarray:
    if abs(degrees) < MIN_SKEW_CORRECTION_DEGREES:
        return image
    height, width = image.shape[:2]
    matrix = cv2.getRotationMatrix2D((width / 2, height / 2), degrees, 1.0)
    return cv2.warpAffine(
        image,
        matrix,
        (width, height),
        flags=cv2.INTER_CUBIC,
        borderMode=cv2.BORDER_REPLICATE,
    )


def _detect_prescription_region(binary: np.ndarray) -> tuple[int, int, int, int]:
    height, width = binary.shape[:2]
    grouped = cv2.dilate(
        cv2.bitwise_not(binary),
        cv2.getStructuringElement(cv2.MORPH_RECT, (40, 8)),
        iterations=1,
    )
    contours, _ = cv2.findContours(grouped, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
    min_area = REGION_MIN_AREA_RATIO * height * width
    boxes = [cv2.boundingRect(contour) for contour in contours if cv2.contourArea(contour) >= min_area]
    if not boxes:
        return 0, 0, width, height

    x0 = max(0, min(x for x, _, _, _ in boxes) - REGION_PADDING)
    y0 = max(0, min(y for _, y, _, _ in boxes) - REGION_PADDING)
    x1 = min(width, max(x + w for x, _, w, _ in boxes) + REGION_PADDING)
    y1 = min(height, max(y + h for _, y, _, h in boxes) + REGION_PADDING)
    return x0, y0, x1, y1


def _split_lines(region: np.ndarray) -> list[tuple[int, int]]:
    row_has_ink = (cv2.bitwise_not(region) > 0).sum(axis=1) > MIN_INK_PIXELS_PER_ROW
    bands: list[tuple[int, int]] = []
    start: int | None = None
    for row, has_ink in enumerate(row_has_ink):
        if has_ink and start is None:
            start = row
        elif not has_ink and start is not None:
            if row - start >= MIN_LINE_HEIGHT:
                bands.append((start, row))
            start = None
    if start is not None and len(row_has_ink) - start >= MIN_LINE_HEIGHT:
        bands.append((start, len(row_has_ink)))

    total_rows = len(row_has_ink)
    return [(max(0, s - LINE_PADDING), min(total_rows, e + LINE_PADDING)) for s, e in bands]
