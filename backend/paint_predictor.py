from pathlib import Path
import shutil
import tempfile

from PIL import Image

try:
    from ultralytics import YOLO
except ImportError:
    YOLO = None


BASE_DIR = Path(__file__).resolve().parent
MODEL_PATH = BASE_DIR / "models" / "paint_damage_yolov8.pt"

_paint_model = None


def get_safe_model_path():
    if "'" not in str(MODEL_PATH):
        return MODEL_PATH

    safe_dir = Path(tempfile.gettempdir()) / "vehicleai_models"
    safe_dir.mkdir(parents=True, exist_ok=True)
    safe_path = safe_dir / MODEL_PATH.name

    if not safe_path.exists() or safe_path.stat().st_mtime < MODEL_PATH.stat().st_mtime:
        shutil.copy2(MODEL_PATH, safe_path)

    return safe_path


def load_paint_model():
    global _paint_model

    if _paint_model is not None:
        return _paint_model

    if YOLO is None:
        raise RuntimeError("Ultralytics is not installed. Run: pip install -r requirements.txt")

    if not MODEL_PATH.exists():
        raise FileNotFoundError(f"Paint YOLO model not found at {MODEL_PATH}. Run backend/train_paint_yolo.py first.")

    _paint_model = YOLO(str(get_safe_model_path()))
    return _paint_model


def _estimate_repaint_probability(detections):
    if not detections:
        return 18

    confidence_score = max(item["confidence"] for item in detections) * 100
    detection_score = min(35, len(detections) * 10)
    class_score = 15 if any(item["class_name"] in {"Paint-Crack", "Paint-fading", "Rust"} for item in detections) else 0
    return int(min(95, max(25, confidence_score * 0.55 + detection_score + class_score)))


def predict_paint_damage(image_path):
    model = load_paint_model()
    Image.open(image_path).verify()

    result = model.predict(source=str(image_path), imgsz=416, conf=0.15, verbose=False)[0]
    names = result.names
    detections = []

    for box in result.boxes:
      class_id = int(box.cls[0])
      confidence = float(box.conf[0])
      xyxy = [round(float(value), 2) for value in box.xyxy[0].tolist()]
      detections.append({
          "class_id": class_id,
          "class_name": names.get(class_id, "Unknown"),
          "confidence": round(confidence, 4),
          "box": xyxy,
      })

    repaint_probability = _estimate_repaint_probability(detections)
    paint_uniformity_score = max(25, 100 - repaint_probability)
    detected_classes = sorted({item["class_name"] for item in detections})

    if not detections:
        paint_result = "No High-Confidence Paint Issue Detected"
        recommendation = "The YOLOv8 model did not find a high-confidence paint issue in this image. If damage is visible, upload a closer, well-lit panel photo and confirm with manual inspection."
    elif repaint_probability >= 60:
        paint_result = "Paint Damage / Repaint Suspected"
        recommendation = "Paint-related damage indicators were detected. Confirm with close-up inspection and paint-depth measurement."
    else:
        paint_result = "Minor Paint Variation Detected"
        recommendation = "Minor paint indicators were detected. Review the selected panel manually before final valuation."

    return {
        "paint_result": paint_result,
        "repaint_probability": repaint_probability,
        "paint_uniformity_score": paint_uniformity_score,
        "detected_classes": detected_classes,
        "detections": detections,
        "recommendation": recommendation,
        "prototype_note": "YOLOv8 Paint Damage Detection: This result was generated using the trained paint damage object detection model and should be used as decision-support evidence.",
    }
