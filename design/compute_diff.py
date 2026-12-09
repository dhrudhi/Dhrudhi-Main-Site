"""Compare design/diffs/picks-1440.png against design/picks-reference-1440.png per region with images masked."""

from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

DESIGN_DIR = Path(__file__).resolve().parent
REF_PATH = DESIGN_DIR / "picks-reference-1440.png"
ACTUAL_PATH = DESIGN_DIR / "diffs" / "picks-1440.png"
OVERLAY_PATH = DESIGN_DIR / "diffs" / "overlay-1440.png"

THRESHOLD = 28

REGIONS: list[tuple[str, tuple[int, int, int, int]]] = [
    ("header (incl. announcement)", (0, 0, 1440, 125)),
    ("hero text (left col)", (208, 125, 720, 385)),
    ("trust strip", (208, 385, 1232, 450)),
    ("section header & chips", (208, 475, 1232, 535)),
    ("card 1", (208, 540, 449, 860)),
    ("card 2", (469, 540, 710, 860)),
    ("card 3", (730, 540, 971, 860)),
    ("card 4", (991, 540, 1232, 860)),
    ("store strip", (0, 860, 1440, 918)),
]


def build_mask(w: int, h: int) -> Image.Image:
    mask = Image.new("L", (w, h), 255)
    draw = ImageDraw.Draw(mask)
    # Hero artwork region
    draw.rectangle([720, 120, 1245, 380], fill=0)
    # Card product image regions (4 cards)
    draw.rectangle([208, 545, 1235, 705], fill=0)
    return mask


def region_diff_pct(
    diff_img: Image.Image, mask: Image.Image, box: tuple[int, int, int, int]
) -> tuple[float, int, int]:
    x1, y1, x2, y2 = box
    total = 0
    changed = 0
    for y in range(y1, min(y2, diff_img.height)):
        for x in range(x1, min(x2, diff_img.width)):
            if mask.getpixel((x, y)) == 0:
                continue
            total += 1
            dr, dg, db = diff_img.getpixel((x, y))
            if max(dr, dg, db) > THRESHOLD:
                changed += 1
    pct = (changed / total) * 100.0 if total else 0.0
    return pct, changed, total


def main() -> None:
    ref = Image.open(REF_PATH).convert("RGB")
    act = Image.open(ACTUAL_PATH).convert("RGB")
    if act.size != ref.size:
        act = act.resize(ref.size, Image.Resampling.LANCZOS)

    w, h = ref.size
    mask = build_mask(w, h)
    diff = ImageChops.difference(ref, act)

    overall_pct, overall_chg, overall_tot = region_diff_pct(diff, mask, (0, 0, w, h))
    print(f"Overall masked diff: {overall_pct:.2f}% ({overall_chg}/{overall_tot})")
    print("-" * 60)
    for name, box in REGIONS:
        pct, chg, tot = region_diff_pct(diff, mask, box)
        flag = " [>8%]" if pct > 8.0 else ""
        print(f"{name:<30} {pct:6.2f}% ({chg}/{tot}){flag}")

    blend = Image.blend(ref, act, 0.5)
    canvas = Image.new("RGB", (w * 3, h))
    canvas.paste(ref, (0, 0))
    canvas.paste(act, (w, 0))
    canvas.paste(blend, (w * 2, 0))
    canvas.save(OVERLAY_PATH)
    print(f"Saved overlay: {OVERLAY_PATH}")


if __name__ == "__main__":
    main()
