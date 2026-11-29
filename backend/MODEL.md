# NoteVault reflection model

NoteVault no longer calls OpenRouter. Its analysis service loads a locally fine-tuned DistilBERT sequence classifier. `train_model.py` trains three reflection bands from the GoEmotions simplified dataset, maps its emotion labels to broad wellness language, prints held-out test metrics, and saves the model and tokenizer.

## Train

From the repository root, install the Python dependencies in `requirements.txt`, then run:

```sh
python backend/train_model.py
```

The default output is `backend/models/wellness-distilbert`. Set `WELLNESS_MODEL_PATH` to change it. The dataset's emotion annotations are proxy labels and do not represent clinical judgments. Report the held-out metrics and limitations in any academic presentation; do not claim diagnosis or clinical accuracy.

## Deploy

The model weights are generated artifacts and are not committed to this repository. For a hosted deployment, publish the trained artifact to a Hugging Face model repository and configure `WELLNESS_MODEL_PATH` to its `owner/repository` ID in the backend environment. Configure `HF_TOKEN` too if the repository is private. Alternatively, include the trained output directory in the backend deployment artifact and point `WELLNESS_MODEL_PATH` at it. The first inference may download model weights and have a cold start.

The crisis signal is a narrow safety net for explicit phrases; it is not a risk assessment. The classifier itself is not a mental-health professional.
