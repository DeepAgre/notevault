"""Local transformer based reflection analysis.

The classifier is trained with ``train_model.py`` and loaded from
``WELLNESS_MODEL_PATH``. Crisis language is handled by a deliberately
conservative safety layer; it is not presented as a diagnosis.
"""

import os
import re
from functools import lru_cache
from pathlib import Path

LABELS = ["Carrying Heavy Weight", "Grounded & Light", "Reflecting & Processing"]


@lru_cache(maxsize=1)
def _load_classifier():
    from transformers import pipeline

    default_path = Path(__file__).resolve().parent / "models" / "wellness-distilbert"
    model_path = os.getenv("WELLNESS_MODEL_PATH", str(default_path))
    is_hub_id = "/" in model_path and not model_path.startswith((".", "/"))
    if not os.path.isdir(model_path) and not is_hub_id:
        raise RuntimeError(
            "The NoteVault reflection model is not installed. Train it with "
            "backend/train_model.py and set WELLNESS_MODEL_PATH to its output."
        )
    return pipeline("text-classification", model=model_path, tokenizer=model_path, top_k=None)


def _safety_signal(text: str) -> bool:
    # A narrow safety net for explicit imminent-risk language. This does not
    # decide sentiment and must not be interpreted as a clinical assessment.
    patterns = (
        r"\b(?:suicid(?:e|al)|kill myself|end my life|self[- ]harm)\b",
        r"\b(?:planning|plan) to (?:hurt|harm|kill) myself\b",
    )
    return any(re.search(pattern, text, re.IGNORECASE) for pattern in patterns)


def analyze_reflection_with_ai(title: str, content: str):
    text = f"{title.strip()}\n{content.strip()}".strip()
    if not text:
        return {
            "sentiment_band": "Reflecting & Processing",
            "sentiment_score": 0.5,
            "crisis_detected": False,
            "empathetic_insight": "A blank page is a valid place to begin.",
        }

    crisis_detected = _safety_signal(text)
    try:
        predictions = _load_classifier()(text[:4000])[0]
    except Exception:
        # Keep journaling available while model weights/runtime are not yet
        # configured. This is intentionally a neutral state, not a rule-based
        # sentiment guess, and the response names the missing model explicitly.
        return {
            "sentiment_band": "Critical Distress" if crisis_detected else "Reflecting & Processing",
            "sentiment_score": 0.5,
            "crisis_detected": crisis_detected,
            "empathetic_insight": (
                "Your safety matters. Please contact someone you trust or local emergency or crisis support now."
                if crisis_detected
                else "Your reflection is saved. The NoteVault model still needs to be configured before it can analyze entries."
            ),
            "model_confidence": None,
            "model_name": "Model not configured",
        }
    by_label = {item["label"]: float(item["score"]) for item in predictions}
    selected = max(by_label, key=by_label.get)
    band = selected if selected in LABELS else "Reflecting & Processing"
    score = by_label.get("Grounded & Light", 0.0) + 0.5 * by_label.get("Reflecting & Processing", 0.0)

    insights = {
        "Carrying Heavy Weight": "You have named something difficult; what is one small, kind next step you can choose?",
        "Grounded & Light": "Notice what is helping you feel steady, and consider how you might return to it.",
        "Reflecting & Processing": "You do not need to solve everything at once; stay curious about what this moment is asking of you.",
    }
    if crisis_detected:
        insight = "Your safety matters. Please contact someone you trust or local emergency or crisis support now."
    else:
        insight = insights[band]

    return {
        "sentiment_band": "Critical Distress" if crisis_detected else band,
        "sentiment_score": round(max(0.0, min(1.0, score)), 4),
        "crisis_detected": crisis_detected,
        "empathetic_insight": insight,
        "model_confidence": round(by_label.get(selected, 0.0), 4),
        "model_name": "NoteVault DistilBERT · GoEmotions fine-tune",
    }
