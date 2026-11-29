"""Train NoteVault's free, local emotion classifier from GoEmotions.

Run from the repo root: python backend/train_model.py
Downloads only the public TSV dataset (about 5 MB) and writes a small sklearn
pipeline to backend/sentiment_model.pkl. No GPU, API key, or paid service.
"""

import csv
import os
import urllib.request
from pathlib import Path

import joblib
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report
from sklearn.pipeline import FeatureUnion, Pipeline

DATA_URL = "https://raw.githubusercontent.com/google-research/google-research/master/goemotions/data/{}.tsv"
DATA_DIR = Path("backend/data/goemotions")
OUTPUT_PATH = Path(os.getenv("WELLNESS_MODEL_PATH", "backend/sentiment_model.pkl"))
EMOTION_NAMES = [
    "admiration", "amusement", "anger", "annoyance", "approval", "caring",
    "confusion", "curiosity", "desire", "disappointment", "disapproval",
    "disgust", "embarrassment", "excitement", "fear", "gratitude", "grief",
    "joy", "love", "nervousness", "optimism", "pride", "realization", "relief",
    "remorse", "sadness", "surprise", "neutral",
]
HEAVY = {"anger", "annoyance", "disappointment", "disapproval", "embarrassment", "fear", "grief", "nervousness", "remorse", "sadness"}
LIGHT = {"admiration", "amusement", "approval", "caring", "desire", "excitement", "gratitude", "joy", "love", "optimism", "pride", "relief"}
LABELS = ["Carrying Heavy Weight", "Grounded & Light", "Reflecting & Processing"]


def map_emotions(label_ids):
    emotions = {EMOTION_NAMES[int(value)] for value in label_ids.split(",")}
    has_heavy = bool(emotions & HEAVY)
    has_light = bool(emotions & LIGHT)
    if has_heavy and not has_light:
        return LABELS[0]
    if has_light and not has_heavy:
        return LABELS[1]
    return LABELS[2]


def read_split(name):
    path = DATA_DIR / f"{name}.tsv"
    path.parent.mkdir(parents=True, exist_ok=True)
    if not path.exists():
        print(f"Downloading public GoEmotions {name} split…")
        urllib.request.urlretrieve(DATA_URL.format(name), path)
    texts, labels = [], []
    with path.open(encoding="utf-8", newline="") as source:
        for row in csv.reader(source, delimiter="\t"):
            if len(row) >= 2 and row[0].strip():
                texts.append(row[0].strip())
                labels.append(map_emotions(row[1]))
    return texts, labels


def main():
    train_texts, train_labels = read_split("train")
    test_texts, test_labels = read_split("test")
    features = FeatureUnion([
        ("word", TfidfVectorizer(ngram_range=(1, 2), min_df=2, max_features=35000, sublinear_tf=True)),
        ("character", TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), min_df=3, max_features=25000, sublinear_tf=True)),
    ])
    model = Pipeline([
        ("features", features),
        ("classifier", LogisticRegression(C=3.0, class_weight="balanced", max_iter=300)),
    ])
    print(f"Training on {len(train_texts):,} examples; evaluating on {len(test_texts):,} held-out examples.")
    model.fit(train_texts, train_labels)
    predictions = model.predict(test_texts)
    print(classification_report(test_labels, predictions, labels=LABELS, zero_division=0))
    OUTPUT_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, OUTPUT_PATH, compress=3)
    print(f"Saved local NoteVault model to {OUTPUT_PATH}")


if __name__ == "__main__":
    main()
