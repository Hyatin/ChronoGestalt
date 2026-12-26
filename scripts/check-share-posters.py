"""Verify the approved PNGs and decode QR codes after simulated JPEG compression."""
import hashlib
import io
import json
import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

pack = Path("ChronoGestalt_Character_Report_Pack/ChronoGestalt_Cinematic_Posters_10")
build = Path(sys.argv[1] if len(sys.argv) > 1 else "data/preview-073-6")
manifest = json.loads((pack / "poster-manifest.json").read_text())
target = "https://hyatin.com/chronogestalt/"
assert manifest["qr"] == target
detector = cv2.QRCodeDetector()
rows = []
for role, entries in manifest["roles"].items():
    assert set(entries) == {"zh", "en"}
    for language, entry in entries.items():
        name = f"ChronoGestalt_{role}.png"
        directory = {"zh": "chposters", "en": "enposters"}[language]
        assert entry["path"] == f"{directory}/{name}"
        original = (pack / entry["path"]).read_bytes()
        assert hashlib.sha256(original).hexdigest() == entry["sha256"]
        assert original == (build / "report/posters" / entry["path"]).read_bytes()
        with Image.open(io.BytesIO(original)) as image:
            assert image.format == "PNG" and image.size == (1080, 1920)
            image = image.convert("RGB")
        decoded = {}
        for width, height, quality in [(1080, 1920, None), (540, 960, 72), (360, 640, 70)]:
            if quality is None:
                sample = image
            else:
                jpeg = io.BytesIO()
                image.resize((width, height), Image.Resampling.LANCZOS).save(jpeg, "JPEG", quality=quality)
                sample = Image.open(jpeg)
            gray = np.asarray(sample.convert("L"))
            value = detector.detectAndDecode(gray)[0]
            if not value:
                # Locate the printed code in the footer at small reproduction sizes.
                footer = gray[height * 3 // 4:, :]
                value = detector.detectAndDecode(cv2.resize(footer, None, fx=3, fy=3,
                                                           interpolation=cv2.INTER_CUBIC))[0]
            decoded[f"{width}x{height}"] = value
        rows.append(dict(role=role, language=language, bytes=len(original),
                         sha256=entry["sha256"], decoded=decoded))
assert len(rows) == 20
print(json.dumps(rows, indent=2))
sys.exit(any(value != target for row in rows for value in row["decoded"].values()))
