"""Offline reflection classification using the locally trained NoteVault model."""

import re
from functools import lru_cache
from pathlib import Path

import joblib

LABELS = ["Carrying Heavy Weight", "Grounded & Light", "Reflecting & Processing"]


@lru_cache(maxsize=1)
def _load_classifier():
    model_path = Path(__file__).resolve().parent / "sentiment_model.pkl"
    return joblib.load(model_path)


def _safety_signal(text: str) -> bool:
    """A limited emergency cue, separate from the learned emotion model."""
    patterns = (
        r"\b(?:suicid(?:e|al)|kill myself|end my life|self[- ]harm)\b",
        r"\b(?:planning|plan) to (?:hurt|harm|kill) myself\b",
    )
    return any(re.search(pattern, text, re.IGNORECASE) for pattern in patterns)


def analyze_reflection_with_ai(title: str, content: str):
    text = f"{title.strip()}\n{content.strip()}".strip()
    crisis_detected = _safety_signal(text)
    if not text:
        return {
            "sentiment_band": "Reflecting & Processing",
            "sentiment_score": 0.5,
            "crisis_detected": False,
            "empathetic_insight": "A blank page is a valid place to begin.",
            "model_name": "NoteVault emotion model",
        }

    try:
        model = _load_classifier()
        probabilities = model.predict_proba([text[:4000]])[0]
        classes = list(model.classes_)
        by_label = {label: float(probabilities[index]) for index, label in enumerate(classes)}
        band = str(max(by_label, key=by_label.get))
        if band not in LABELS:
            band = "Reflecting & Processing"
        confidence = by_label.get(band, 0.0)
        score = by_label.get("Grounded & Light", 0.0) + 0.5 * by_label.get("Reflecting & Processing", 0.0)
        model_name = "NoteVault emotion model · GoEmotions trained"
    except Exception:
        # Do not silently substitute keyword rules or claim the model ran.
        band, confidence, score = "Reflecting & Processing", None, 0.5
        model_name = "Model unavailable"

    insights = {
        "Carrying Heavy Weight": "You have named something difficult; what is one small, kind next step you can choose?",
        "Grounded & Light": "Notice what is helping you feel steady, and consider how you might return to it.",
        "Reflecting & Processing": "You do not need to solve everything at once; stay curious about what this moment is asking of you.",
    }
    if crisis_detected:
        insight = "Your safety matters. Please contact someone you trust or local emergency or crisis support now."
    elif model_name == "Model unavailable":
        insight = "Your reflection is saved, but the local model could not run. No automated analysis was made."
    else:
        insight = insights[band]

    return {
        "sentiment_band": "Critical Distress" if crisis_detected else band,
        "sentiment_score": round(max(0.0, min(1.0, score)), 4),
        "crisis_detected": crisis_detected,
        "empathetic_insight": insight,
        "model_confidence": round(confidence, 4) if confidence is not None else None,
        "model_name": model_name,
    }
