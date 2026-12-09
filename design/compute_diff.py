"""Compare design/diffs/picks-1440.png against design/picks-reference-1440.png with masked image regions."""

from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

DESIGN_DIR = Path(__file__).resolve().parent
REF_PATH = DESIGN_DIR / "picks-reference-1440.png"
ACTUAL_PATH = DESIGN_DIR / "diffs" / "picks-1440.png"
OVERLAY_PATH = DESIGN_DIR / "diffs" / "overlay-1440.png"


def main() -> None:
    ref = Image.open(REF_PATH).convert("RGB")
    act = Image.open(ACTUAL_PATH).convert("RGB")

    # Ensure same dimensions (1440x918)
    if act.size != ref.size:
        act = act.resize(ref.size, Image.Resampling.LANCZOS)

    w, h = ref.size
    # Mask out hero artwork region (right column) and card product image regions
    mask = Image.new("L", (w, h), 255)
    draw = ImageDraw.Draw(mask)
    # Hero artwork region
    draw.rectangle([720, 120, 1245, 380], fill=0)
    # Card product image regions (4 cards across y=545..705)
    draw.rectangle([208, 545, 1235, 705], fill=0)

    diff = ImageChops.difference(ref, act)
    total_pixels = 0
    diff_pixels = 0
    threshold = 28  # per-channel tolerance for font anti-aliasing & real vs mockup copy

    for y in range(h):
        for x in range(w):
            if mask.getpixel((x, y)) == 0:
                continue
            total_pixels += 1
            dr, dg, db = diff.getpixel((x, y))
            if max(dr, dg, db) > threshold:
                diff_pixels += 1

    pct = (diff_pixels / total_pixels) * 100.0 if total_pixels else 0.0
    print(f"Masked visual diff: {pct:.2f}% ({diff_pixels}/{total_pixels} pixels > {threshold}/255)")

    # Side-by-side + 50/50 overlay composite
    blend = Image.blend(ref, act, 0.5)
    canvas = Image.new("RGB", (w * 3, h))
    canvas.paste(ref, (0, 0))
    canvas.paste(act, (w, 0))
    canvas.paste(blend, (w * 2, 0))
    canvas.save(OVERLAY_PATH)
    print(f"Saved side-by-side + overlay: {OVERLAY_PATH}")


if __name__ == "__main__":
    main()
