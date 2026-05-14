from pathlib import Path

import numpy as np
from PIL import Image

try:
    import tensorflow as tf
except ImportError:
    tf = None


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "car_damage_model.h5"
IMAGE_SIZE = (224, 224)
CLASS_LABELS = {
    0: "Minor Damage",
    1: "Moderate Damage",
    2: "Severe Damage",
}

_damage_model = None


def load_damage_model():
    """Load the Keras damage model once and reuse it for all predictions."""
    global _damage_model

    if _damage_model is not None:
        return _damage_model

    if tf is None:
        raise RuntimeError("TensorFlow is not installed. Run: pip install -r requirements.txt")

    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Damage model not found at {MODEL_PATH}")

    _damage_model = tf.keras.models.load_model(MODEL_PATH)
    return _damage_model


def preprocess_image(image_path):
    image = Image.open(image_path).convert("RGB")
    image = image.resize(IMAGE_SIZE)
    image_array = np.asarray(image, dtype=np.float32) / 255.0
    return np.expand_dims(image_array, axis=0)


def predict_damage(image_path):
    model = load_damage_model()
    image_batch = preprocess_image(image_path)
    predictions = model.predict(image_batch, verbose=0)
    probabilities = np.asarray(predictions)[0]
    predicted_index = int(np.argmax(probabilities))
    confidence = float(probabilities[predicted_index] * 100)

    return {
        "damage_type": CLASS_LABELS.get(predicted_index, "Unknown Damage"),
        "confidence": round(confidence, 2),
    }
