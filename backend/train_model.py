"""Fine-tune DistilBERT for a transparent, three-band reflection classifier.

Run from the repository root: python backend/train_model.py
The GoEmotions labels are weak proxies for journaling states, not clinical labels.
Review the validation report and dataset suitability before presenting results.
"""

import os

import numpy as np
from datasets import load_dataset
from sklearn.metrics import classification_report
from transformers import (
    AutoModelForSequenceClassification,
    AutoTokenizer,
    Trainer,
    TrainingArguments,
)

MODEL_NAME = os.getenv("BASE_MODEL", "distilbert/distilbert-base-uncased")
OUTPUT_DIR = os.getenv("WELLNESS_MODEL_PATH", "backend/models/wellness-distilbert")
LABEL_NAMES = ["Carrying Heavy Weight", "Grounded & Light", "Reflecting & Processing"]
HEAVY = {"anger", "annoyance", "disappointment", "disapproval", "embarrassment", "fear", "grief", "nervousness", "remorse", "sadness"}
LIGHT = {"admiration", "amusement", "approval", "caring", "desire", "excitement", "gratitude", "joy", "love", "optimism", "pride", "relief"}


def band_for(labels, names):
    emotions = {names[index] for index in labels}
    heavy, light = bool(emotions & HEAVY), bool(emotions & LIGHT)
    if heavy and not light:
        return 0
    if light and not heavy:
        return 1
    return 2


def main():
    dataset = load_dataset("google-research-datasets/go_emotions", "simplified")
    label_names = dataset["train"].features["labels"].feature.names

    def prepare(batch):
        return {"label": [band_for(labels, label_names) for labels in batch["labels"]]}

    dataset = dataset.map(prepare, batched=True)
    dataset = dataset.filter(lambda row: bool(row["text"].strip()))
    tokenizer = AutoTokenizer.from_pretrained(MODEL_NAME)

    def tokenize(batch):
        return tokenizer(batch["text"], truncation=True, max_length=256)

    tokenized = dataset.map(tokenize, batched=True)
    tokenized = tokenized.remove_columns(["labels"])
    tokenized = tokenized.rename_column("label", "labels")
    tokenized = tokenized.remove_columns([c for c in tokenized["train"].column_names if c not in {"input_ids", "attention_mask", "labels"}])
    model = AutoModelForSequenceClassification.from_pretrained(
        MODEL_NAME,
        num_labels=len(LABEL_NAMES),
        id2label={i: label for i, label in enumerate(LABEL_NAMES)},
        label2id={label: i for i, label in enumerate(LABEL_NAMES)},
    )

    args = TrainingArguments(
        output_dir="backend/training-checkpoints",
        eval_strategy="epoch",
        save_strategy="epoch",
        learning_rate=2e-5,
        per_device_train_batch_size=16,
        per_device_eval_batch_size=32,
        num_train_epochs=3,
        weight_decay=0.01,
        load_best_model_at_end=True,
        metric_for_best_model="eval_loss",
        report_to="none",
    )
    trainer = Trainer(model=model, args=args, train_dataset=tokenized["train"], eval_dataset=tokenized["validation"], processing_class=tokenizer)
    trainer.train()
    output = trainer.predict(tokenized["test"])
    predicted = np.argmax(output.predictions, axis=1)
    print(classification_report(output.label_ids, predicted, target_names=LABEL_NAMES, zero_division=0))
    trainer.save_model(OUTPUT_DIR)
    tokenizer.save_pretrained(OUTPUT_DIR)
    print(f"Saved trained model to {OUTPUT_DIR}")


if __name__ == "__main__":
    main()
