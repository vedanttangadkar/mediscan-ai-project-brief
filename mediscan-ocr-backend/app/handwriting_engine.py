from __future__ import annotations

import threading

import cv2
import numpy as np

MODEL_ID = "microsoft/trocr-base-handwritten"
MAX_NEW_TOKENS = 64
NUM_BEAMS = 4

_load_lock = threading.Lock()
_processor = None
_model = None


def _load_model():
    global _processor, _model
    with _load_lock:
        if _model is None:
            from transformers import TrOCRProcessor, VisionEncoderDecoderModel

            _processor = TrOCRProcessor.from_pretrained(MODEL_ID)
            _model = VisionEncoderDecoderModel.from_pretrained(MODEL_ID)
            _model.eval()
    return _processor, _model


def read_handwritten_lines(crops: list[np.ndarray]) -> list[tuple[str, float]]:
    import torch
    from PIL import Image

    processor, model = _load_model()
    results: list[tuple[str, float]] = []
    for crop in crops:
        rgb = cv2.cvtColor(crop, cv2.COLOR_GRAY2RGB)
        pixel_values = processor(images=Image.fromarray(rgb), return_tensors="pt").pixel_values
        with torch.no_grad():
            output = model.generate(
                pixel_values,
                max_new_tokens=MAX_NEW_TOKENS,
                num_beams=NUM_BEAMS,
                output_scores=True,
                return_dict_in_generate=True,
            )
        text = processor.batch_decode(output.sequences, skip_special_tokens=True)[0].strip()
        # sequences_scores are length-normalized log probabilities, so exp() maps them to a 0-1 score.
        confidence = float(torch.exp(output.sequences_scores[0]))
        results.append((text, confidence))
    return results
