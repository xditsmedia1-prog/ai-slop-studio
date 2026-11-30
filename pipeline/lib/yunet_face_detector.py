"""OpenCV YuNet face detection wrapper using face_detection_yunet_2023mar.onnx (MIT)."""
from __future__ import annotations

from pathlib import Path
from typing import Any

import cv2
import numpy as np

DEFAULT_MODEL = Path(__file__).resolve().parent.parent / "models" / "face_detection_yunet_2023mar.onnx"


class YuNetFaceTracker:
    """Fast local CPU/ONNX face tracker returning bounding boxes and facial landmarks."""

    def __init__(self, model_path: Path | str | None = None, score_threshold: float = 0.65) -> None:
        self.model_path = str(model_path or DEFAULT_MODEL)
        self.score_threshold = score_threshold
        self._detector: Any = None
        self._size: tuple[int, int] = (0, 0)

    def _ensure(self, w: int, h: int) -> Any:
        if self._detector is None or self._size != (w, h):
            self._detector = cv2.FaceDetectorYN.create(
                self.model_path,
                "",
                (w, h),
                self.score_threshold,
                0.3,
                5000,
            )
            self._size = (w, h)
        return self._detector

    def detect(self, bgr_frame: np.ndarray) -> list[dict[str, Any]]:
        """Detect faces in BGR image; returns list sorted by box area * score descending."""
        h, w = bgr_frame.shape[:2]
        det = self._ensure(w, h)
        _, faces = det.detect(bgr_frame)
        if faces is None or len(faces) == 0:
            return []

        results: list[dict[str, Any]] = []
        for row in faces:
            x, y, bw, bh = float(row[0]), float(row[1]), float(row[2]), float(row[3])
            score = float(row[14])
            right_eye = (float(row[4]), float(row[5]))
            left_eye = (float(row[6]), float(row[7]))
            nose = (float(row[8]), float(row[9]))
            mouth_r = (float(row[10]), float(row[11]))
            mouth_l = (float(row[12]), float(row[13]))
            results.append(
                {
                    "box": [x, y, bw, bh],
                    "box_norm": [x / w, y / h, bw / w, bh / h],
                    "center_norm": [(x + bw / 2.0) / w, (y + bh / 2.0) / h],
                    "eye_y_norm": ((right_eye[1] + left_eye[1]) * 0.5) / h,
                    "nose_norm": [nose[0] / w, nose[1] / h],
                    "mouth_box_norm": [
                        min(mouth_r[0], mouth_l[0]) / w,
                        min(mouth_r[1], mouth_l[1]) / h,
                        max(1.0, abs(mouth_l[0] - mouth_r[0])) / w,
                        max(1.0, bh * 0.16) / h,
                    ],
                    "score": score,
                }
            )
        results.sort(key=lambda r: r["box"][2] * r["box"][3] * r["score"], reverse=True)
        return results
