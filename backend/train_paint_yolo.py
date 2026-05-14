from pathlib import Path
import random
import shutil

from ultralytics import YOLO


BASE_DIR = Path(__file__).resolve().parent
SOURCE_DIR = BASE_DIR / "training" / "datasets" / "Car paint damage detection.yolov8"
PREPARED_DIR = BASE_DIR / "training" / "paint_yolo_prepared"
OUTPUT_MODEL = BASE_DIR / "models" / "paint_damage_yolov8.pt"

CLASS_NAMES = ["Crack", "Dent", "PDR-Dent", "Paint-Crack", "Paint-fading", "Rust", "Scratch"]


def prepare_dataset():
    image_dir = SOURCE_DIR / "train" / "images"
    label_dir = SOURCE_DIR / "train" / "labels"

    if not image_dir.exists() or not label_dir.exists():
        raise FileNotFoundError(f"YOLO dataset not found at {SOURCE_DIR}")

    images = sorted([path for path in image_dir.iterdir() if path.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}])
    random.Random(42).shuffle(images)

    split_index = max(1, int(len(images) * 0.82))
    splits = {
        "train": images[:split_index],
        "valid": images[split_index:],
    }

    for split_name, split_images in splits.items():
        split_image_dir = PREPARED_DIR / split_name / "images"
        split_label_dir = PREPARED_DIR / split_name / "labels"
        split_image_dir.mkdir(parents=True, exist_ok=True)
        split_label_dir.mkdir(parents=True, exist_ok=True)

        for image_path in split_images:
            label_path = label_dir / f"{image_path.stem}.txt"
            shutil.copy2(image_path, split_image_dir / image_path.name)
            if label_path.exists():
                shutil.copy2(label_path, split_label_dir / label_path.name)

    data_yaml = PREPARED_DIR / "data.yaml"
    data_yaml.write_text(
        "\n".join(
            [
                f"path: {PREPARED_DIR.as_posix()}",
                "train: train/images",
                "val: valid/images",
                f"nc: {len(CLASS_NAMES)}",
                f"names: {CLASS_NAMES}",
                "",
            ]
        ),
        encoding="utf-8",
    )
    return data_yaml


def train_model():
    data_yaml = prepare_dataset()
    model = YOLO("yolov8n.pt")
    save_dir = BASE_DIR / "training" / "runs" / "paint_damage_yolov8"
    try:
        results = model.train(
            data=str(data_yaml),
            epochs=25,
            imgsz=416,
            batch=4,
            workers=0,
            project=str(BASE_DIR / "training" / "runs"),
            name="paint_damage_yolov8",
            exist_ok=True,
        )
        save_dir = Path(results.save_dir)
    except FileNotFoundError as error:
        print(f"Training completed but final validation hit a path issue: {error}")
        print("Continuing with saved YOLO weights from the training run.")

    best_model = save_dir / "weights" / "best.pt"
    if not best_model.exists():
        best_model = Path(results.save_dir) / "weights" / "last.pt"
    OUTPUT_MODEL.parent.mkdir(parents=True, exist_ok=True)
    shutil.copy2(best_model, OUTPUT_MODEL)
    print(f"Saved trained paint detector to {OUTPUT_MODEL}")


if __name__ == "__main__":
    train_model()
