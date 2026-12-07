from __future__ import annotations

import hashlib
import hmac
import logging
import os
from collections import OrderedDict
from threading import Lock

from fastapi import FastAPI, File, Form, Header, HTTPException, UploadFile
from fastapi.concurrency import run_in_threadpool
from fastapi.middleware.cors import CORSMiddleware

from app.medicine_matcher import load_medicine_database
from app.ocr_engine import RecognitionUnavailable, analyze_prescription

logger = logging.getLogger(__name__)

MAX_UPLOAD_BYTES = 10 * 1024 * 1024
CACHE_CAPACITY = 64

app = FastAPI(
    title="MediScan OCR",
    version="1.0.0",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in os.getenv("ALLOWED_ORIGINS", "").split(",") if origin.strip()],
    allow_methods=["POST"],
    allow_headers=["X-API-Key"],
)

medicine_database = load_medicine_database(os.getenv("MEDICINE_DATABASE_PATH"))
_cache: OrderedDict[str, dict] = OrderedDict()
_cache_lock = Lock()


def sniff_mime_type(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    if data.startswith(b"%PDF"):
        return "application/pdf"
    return None


def require_api_key(provided: str | None) -> None:
    expected = os.getenv("INTERNAL_API_KEY", "")
    if not expected:
        raise HTTPException(status_code=503, detail="The OCR service is not configured.")
    if not provided or not hmac.compare_digest(provided.encode(), expected.encode()):
        raise HTTPException(status_code=401, detail="Invalid API key.")


def _cache_key(data: bytes, filename: str, request_verification: bool) -> str:
    digest = hashlib.sha256(data).hexdigest()
    return f"{digest}:{filename}:{int(request_verification)}"


def _cache_get(key: str) -> dict | None:
    with _cache_lock:
        value = _cache.get(key)
        if value is not None:
            _cache.move_to_end(key)
        return value


def _cache_put(key: str, value: dict) -> None:
    with _cache_lock:
        _cache[key] = value
        _cache.move_to_end(key)
        while len(_cache) > CACHE_CAPACITY:
            _cache.popitem(last=False)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/analyze-prescription")
async def analyze_prescription_upload(
    file: UploadFile = File(...),
    request_verification: bool = Form(False),
    x_api_key: str | None = Header(default=None),
) -> dict:
    require_api_key(x_api_key)

    data = await file.read(MAX_UPLOAD_BYTES + 1)
    if not data:
        raise HTTPException(status_code=400, detail="Choose a prescription file to scan.")
    if len(data) > MAX_UPLOAD_BYTES:
        raise HTTPException(status_code=413, detail="Prescription files must be 10 MB or smaller.")

    mime_type = sniff_mime_type(data)
    if mime_type is None:
        raise HTTPException(status_code=415, detail="Upload a JPG, PNG, WEBP, or PDF prescription.")

    filename = file.filename or ""
    cache_key = _cache_key(data, filename, request_verification)
    cached = _cache_get(cache_key)
    if cached is not None:
        return cached

    try:
        result = await run_in_threadpool(
            analyze_prescription,
            data,
            mime_type,
            filename,
            request_verification,
            medicine_database,
        )
    except RecognitionUnavailable as error:
        raise HTTPException(status_code=503, detail=str(error)) from error
    except ValueError as error:
        raise HTTPException(status_code=422, detail=str(error)) from error
    except Exception:
        logger.exception("Prescription analysis failed")
        raise HTTPException(
            status_code=500,
            detail="We could not read this prescription. Try a clearer photo.",
        ) from None

    _cache_put(cache_key, result)
    return result
