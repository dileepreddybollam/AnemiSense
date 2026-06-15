"""
AnemiSense — ROI Extractor
Extracts the lower conjunctiva region from eye images using MediaPipe Face Landmarker.
Falls back to the full image when no face is detected (assumes pre-cropped input).
"""

import os
import urllib.request
import cv2
import numpy as np
from PIL import Image

import mediapipe as mp
from mediapipe.tasks import python as mp_python
from mediapipe.tasks.python import vision


def _get_landmarker(base_dir: str) -> vision.FaceLandmarker:
    task_path = os.path.join(base_dir, "face_landmarker.task")

    if not os.path.exists(task_path):
        print("Downloading MediaPipe face_landmarker.task ...")
        url = (
            "https://storage.googleapis.com/mediapipe-models/"
            "face_landmarker/face_landmarker/float16/1/face_landmarker.task"
        )
        urllib.request.urlretrieve(url, task_path)
        print("Download complete.")

    base_options = mp_python.BaseOptions(model_asset_path=task_path)
    options = vision.FaceLandmarkerOptions(
        base_options=base_options,
        num_faces=1,
    )
    return vision.FaceLandmarker.create_from_options(options)


# Module-level singleton — created lazily on first call
_detector = None


def _ensure_detector():
    global _detector
    if _detector is None:
        base_dir = os.path.dirname(os.path.abspath(__file__))
        _detector = _get_landmarker(base_dir)
    return _detector


def extract_conjunctiva(image_bytes: bytes) -> Image.Image:
    """
    Accept raw image bytes, detect the face, crop the lower conjunctiva ROI.
    Returns a PIL Image of the ROI (or the full image if no face found).
    """
    arr = np.frombuffer(image_bytes, dtype=np.uint8)
    img = cv2.imdecode(arr, cv2.IMREAD_COLOR)
    if img is None:
        raise ValueError("Could not decode image bytes")

    img_rgb = cv2.cvtColor(img, cv2.COLOR_BGR2RGB)
    mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=img_rgb)

    detector = _ensure_detector()
    result = detector.detect(mp_image)

    if not result.face_landmarks:
        # No face found — assume image is already a close-up of the conjunctiva
        return Image.fromarray(img_rgb)

    landmarks = result.face_landmarks[0]
    h, w, _ = img.shape

    # Left eye lower contour landmarks (MediaPipe face mesh indices)
    left_lower = [33, 246, 161, 160, 159, 158, 157, 173, 133, 155, 154, 153, 145, 144, 163, 7]
    right_lower = [362, 382, 381, 380, 374, 373, 390, 249, 263, 466, 388, 387, 386, 385, 384, 398]

    # Pick the eye with the larger visible area
    def eye_bbox(indices):
        xs = [int(landmarks[i].x * w) for i in indices]
        ys = [int(landmarks[i].y * h) for i in indices]
        return min(xs), max(xs), min(ys), max(ys)

    l_x1, l_x2, l_y1, l_y2 = eye_bbox(left_lower)
    r_x1, r_x2, r_y1, r_y2 = eye_bbox(right_lower)

    l_area = (l_x2 - l_x1) * (l_y2 - l_y1)
    r_area = (r_x2 - r_x1) * (r_y2 - r_y1)

    if l_area >= r_area:
        min_x, max_x, min_y, max_y = l_x1, l_x2, l_y1, l_y2
    else:
        min_x, max_x, min_y, max_y = r_x1, r_x2, r_y1, r_y2

    eye_w = max_x - min_x
    eye_h = max_y - min_y

    # Crop: focus on lower half of eye region, extend downward for conjunctiva
    y1 = max(0, min_y + int(eye_h * 0.3))
    y2 = min(h, max_y + int(eye_h * 1.0))
    x1 = max(0, min_x - int(eye_w * 0.15))
    x2 = min(w, max_x + int(eye_w * 0.15))

    roi = img_rgb[y1:y2, x1:x2]
    if roi.size == 0:
        return Image.fromarray(img_rgb)

    return Image.fromarray(roi)


def shutdown():
    """Explicitly close the detector to avoid garbage-collection errors."""
    global _detector
    if _detector is not None:
        _detector.close()
        _detector = None
