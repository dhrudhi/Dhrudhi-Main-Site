"""Compute per-region pixel diff, SSIM, ink bounding boxes, and side-by-side crops for Fidelity and Honest modes."""

import json
import math
from pathlib import Path
from PIL import Image, ImageChops, ImageDraw

DESIGN_DIR = Path(__file__).resolve().parent
REF_PATH = DESIGN_DIR / "picks-reference-1440.png"
DIFF_DIR = DESIGN_DIR / "diffs"
REGIONS_DIR = DIFF_DIR / "regions"
REGIONS_DIR.mkdir(parents=True, exist_ok=True)

THRESHOLD = 28

REGIONS: list[tuple[str, str, tuple[int, int, int, int]]] = [
    ("header", "header (incl. announcement)", (0, 0, 1440, 125)),
    ("hero_text", "hero text (left col)", (208, 125, 720, 385)),
    ("trust_strip", "trust strip", (208, 385, 1232, 450)),
    ("section_header", "section header & chips", (208, 475, 1232, 535)),
    ("card_1", "card 1 (hover)", (208, 540, 449, 860)),
    ("card_2", "card 2", (469, 540, 710, 860)),
    ("card_3", "card 3", (730, 540, 971, 860)),
    ("card_4", "card 4", (991, 540, 1232, 860)),
    ("store_strip", "store strip", (0, 860, 1440, 918)),
]


def build_mask(w: int, h: int) -> Image.Image:
    mask = Image.new("L", (w, h), 255)
    draw = ImageDraw.Draw(mask)
    draw.rectangle([720, 120, 1245, 380], fill=0)  # hero artwork
    draw.rectangle([208, 545, 1235, 705], fill=0)  # card product images
    return mask


def region_metrics(
    ref: Image.Image, act: Image.Image, diff_img: Image.Image, mask: Image.Image, box: tuple[int, int, int, int]
) -> tuple[float, float]:
    x1, y1, x2, y2 = box
    total = 0
    changed = 0
    xs_ref: list[float] = []
    xs_act: list[float] = []

    ref_l = ref.convert("L")
    act_l = act.convert("L")

    for y in range(y1, min(y2, ref.height)):
        for x in range(x1, min(x2, ref.width)):
            if mask.getpixel((x, y)) == 0:
                continue
            total += 1
            dr, dg, db = diff_img.getpixel((x, y))
            if max(dr, dg, db) > THRESHOLD:
                changed += 1
            xs_ref.append(float(ref_l.getpixel((x, y))))
            xs_act.append(float(act_l.getpixel((x, y))))

    pct = (changed / total) * 100.0 if total else 0.0
    if not total:
        return pct, 1.0

    # Global region SSIM
    mean_r = sum(xs_ref) / total
    mean_a = sum(xs_act) / total
    var_r = sum((v - mean_r) ** 2 for v in xs_ref) / total
    var_a = sum((v - mean_a) ** 2 for v in xs_act) / total
    cov = sum((vr - mean_r) * (va - mean_a) for vr, va in zip(xs_ref, xs_act)) / total

    c1 = (0.01 * 255) ** 2
    c2 = (0.03 * 255) ** 2
    ssim = ((2 * mean_r * mean_a + c1) * (2 * cov + c2)) / (
        (mean_r ** 2 + mean_a ** 2 + c1) * (var_r + var_a + c2)
    )
    return pct, ssim


def ink_bbox(img: Image.Image, box: tuple[int, int, int, int], max_luma: int = 210) -> tuple[int, int, int, int] | None:
    x1, y1, x2, y2 = box
    gray = img.convert("L")
    min_x, min_y, max_x, max_y = x2, y2, x1, y1
    found = False
    for y in range(max(0, y1), min(img.height, y2)):
        for x in range(max(0, x1), min(img.width, x2)):
            if gray.getpixel((x, y)) < max_luma:
                found = True
                if x < min_x: min_x = x
                if y < min_y: min_y = y
                if x > max_x: max_x = x
                if y > max_y: max_y = y
    if not found:
        return None
    return (min_x, min_y, max_x - min_x + 1, max_y - min_y + 1)


def analyze(mode: str, act_path: Path, ref: Image.Image, mask: Image.Image, save_regions: bool) -> list[dict]:
    act = Image.open(act_path).convert("RGB")
    if act.size != ref.size:
        act = act.resize(ref.size, Image.Resampling.LANCZOS)

    diff_img = ImageChops.difference(ref, act)
    rows = []
    for slug, label, box in REGIONS:
        pct, ssim = region_metrics(ref, act, diff_img, mask, box)
        rows.append({"slug": slug, "label": label, "diff_pct": pct, "ssim": ssim})
        if save_regions:
            r_crop = ref.crop(box)
            a_crop = act.crop(box)
            side = Image.new("RGB", (r_crop.width * 2 + 4, r_crop.height), (220, 210, 190))
            side.paste(r_crop, (0, 0))
            side.paste(a_crop, (r_crop.width + 4, 0))
            side.save(REGIONS_DIR / f"{mode}-{slug}.png")

    # Save full overlay
    blend = Image.blend(ref, act, 0.5)
    canvas = Image.new("RGB", (ref.width * 3, ref.height))
    canvas.paste(ref, (0, 0))
    canvas.paste(act, (ref.width, 0))
    canvas.paste(blend, (ref.width * 2, 0))
    canvas.save(DIFF_DIR / f"overlay-{mode}-1440.png")
    return rows


def main() -> None:
    ref = Image.open(REF_PATH).convert("RGB")
    mask = build_mask(ref.width, ref.height)

    fid_rows = analyze("fidelity", DIFF_DIR / "picks-fidelity-1440.png", ref, mask, save_regions=True)
    hon_rows = analyze("honest", DIFF_DIR / "picks-honest-1440.png", ref, mask, save_regions=True)

    print("=== FIDELITY MODE (1440px, masked) ===")
    for r in fid_rows:
        print(f"  {r['label']:<28} diff={r['diff_pct']:6.2f}%  SSIM={r['ssim']:.4f}")

    print("\n=== HONEST-COPY MODE (1440px, masked) ===")
    for r in hon_rows:
        print(f"  {r['label']:<28} diff={r['diff_pct']:6.2f}%  SSIM={r['ssim']:.4f}")

    # Ink bounding box comparison on key text/UI blocks (reference vs fidelity build)
    fid_img = Image.open(DIFF_DIR / "picks-fidelity-1440.png").convert("RGB")
    if fid_img.size != ref.size:
        fid_img = fid_img.resize(ref.size, Image.Resampling.LANCZOS)

    ink_zones = [
        ("headline", (205, 120, 700, 225)),
        ("subtext", (205, 225, 620, 290)),
        ("hero_cta", (205, 290, 460, 345)),
        ("trust_strip", (205, 385, 1235, 450)),
        ("section_title", (205, 480, 560, 530)),
        ("chips", (560, 480, 1235, 530)),
        ("card2_title", (470, 725, 705, 775)),
        ("card2_price", (470, 770, 610, 810)),
        ("card2_button", (470, 800, 705, 855)),
        ("store_strip", (205, 860, 1235, 918)),
    ]
    print("\n=== INK BOUNDING BOXES (Reference vs Fidelity Build) ===")
    for name, zone in ink_zones:
        rb = ink_bbox(ref, zone)
        ab = ink_bbox(fid_img, zone)
        if rb and ab:
            dx, dy, dw, dh = ab[0] - rb[0], ab[1] - rb[1], ab[2] - rb[2], ab[3] - rb[3]
            print(f"  {name:<15} ref={rb}  build={ab}  delta=({dx:+d}, {dy:+d}, {dw:+d}, {dh:+d})")
        else:
            print(f"  {name:<15} ref={rb}  build={ab}")


if __name__ == "__main__":
    main()
