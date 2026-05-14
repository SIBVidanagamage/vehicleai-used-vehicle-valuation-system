import os
import pickle
from typing import Any

import pandas as pd

BACKEND_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
MODEL_PATH = os.path.join(BACKEND_ROOT, "vehicle_price_model.pkl")
ENCODERS_PATH = os.path.join(BACKEND_ROOT, "label_encoders.pkl")

MODEL_NAME = "Random Forest Regressor"
CONFIDENCE_SCORE = 87.6
TRAINING_FEATURES = [
    "Brand",
    "Model",
    "YOM",
    "Engine (cc)",
    "Gear",
    "Fuel Type",
    "Millage(KM)",
    "Condition",
    "Vehicle_Age",
]

CATEGORICAL_FEATURES = {
    "Brand": "brand",
    "Model": "model",
    "Gear": "gear",
    "Fuel Type": "fuel_type",
    "Condition": "condition",
}

ENCODER_ALIASES = {
    "Brand": ["brand"],
    "Model": ["model"],
    "Gear": ["gear"],
    "Fuel Type": ["fuel_type", "fuel"],
    "Condition": ["condition"],
}

INPUT_TO_TRAINING = {
    "brand": "Brand",
    "model": "Model",
    "yom": "YOM",
    "engine_cc": "Engine (cc)",
    "gear": "Gear",
    "fuel_type": "Fuel Type",
    "mileage_km": "Millage(KM)",
    "condition": "Condition",
}

_model = None
_encoders = None
_load_error = None


def _load_pickle(path: str) -> Any:
    with open(path, "rb") as file:
        return pickle.load(file)


def load_model_assets(force: bool = False):
    """Load model and encoders once and keep them in module-level memory."""
    global _model, _encoders, _load_error

    if _model is not None and _encoders is not None and not force:
        return _model, _encoders

    try:
        if not os.path.exists(MODEL_PATH):
            raise FileNotFoundError(f"Missing model file: {MODEL_PATH}")
        if not os.path.exists(ENCODERS_PATH):
            raise FileNotFoundError(f"Missing encoders file: {ENCODERS_PATH}")

        _model = _load_pickle(MODEL_PATH)
        _encoders = _load_pickle(ENCODERS_PATH)
        _load_error = None
    except Exception as error:
        _model = None
        _encoders = None
        _load_error = str(error)

    return _model, _encoders


def get_model_status():
    return {
        "loaded": _model is not None and _encoders is not None,
        "error": _load_error,
        "model_path": MODEL_PATH,
        "encoders_path": ENCODERS_PATH,
    }


def _get_encoder(training_feature: str):
    if not isinstance(_encoders, dict):
        return None

    api_feature = CATEGORICAL_FEATURES.get(training_feature)
    possible_keys = [
        training_feature,
        api_feature,
        training_feature.lower(),
        training_feature.replace(" ", "_").lower(),
        *ENCODER_ALIASES.get(training_feature, []),
    ]

    for key in possible_keys:
        if key and key in _encoders:
            return _encoders[key]

    return None


def _encode_value(training_feature: str, value):
    encoder = _get_encoder(training_feature)
    if encoder is None:
        return value

    candidates = [
        value,
        str(value),
        str(value).upper(),
        str(value).title(),
        str(value).lower(),
    ]

    for candidate in candidates:
        if candidate in encoder.classes_:
            return encoder.transform([candidate])[0]

    raise LookupError("Selected brand/model/value is not available in the trained dataset.")


def _require(payload: dict, key: str):
    value = payload.get(key)
    if value in (None, ""):
        raise ValueError(f"Missing required field: {key}")
    return value


def build_feature_frame(payload: dict) -> pd.DataFrame:
    yom = int(_require(payload, "yom"))
    vehicle_age = 2026 - yom

    row = {
        "Brand": _encode_value("Brand", _require(payload, "brand")),
        "Model": _encode_value("Model", _require(payload, "model")),
        "YOM": yom,
        "Engine (cc)": int(_require(payload, "engine_cc")),
        "Gear": _encode_value("Gear", _require(payload, "gear")),
        "Fuel Type": _encode_value("Fuel Type", _require(payload, "fuel_type")),
        "Millage(KM)": int(_require(payload, "mileage_km")),
        "Condition": _encode_value("Condition", _require(payload, "condition")),
        "Vehicle_Age": vehicle_age,
    }

    return pd.DataFrame([[row[column] for column in TRAINING_FEATURES]], columns=TRAINING_FEATURES)


def predict_price(payload: dict):
    if _model is None or _encoders is None:
        raise RuntimeError(_load_error or "Model assets are not loaded.")

    feature_frame = build_feature_frame(payload)
    predicted = float(_model.predict(feature_frame)[0])

    return {
        "predicted_price_lkr": round(predicted, 2),
        "min_price_lkr": round(predicted * 0.92, 2),
        "max_price_lkr": round(predicted * 1.08, 2),
        "confidence_score": CONFIDENCE_SCORE,
        "model": MODEL_NAME,
    }
