"""Extract color tokens, WCAG contrast ratios, and 1440px landmark boxes from design/picks-reference.png."""

from pathlib import Path
import statistics
from PIL import Image

DESIGN_DIR = Path(__file__).resolve().parent
REF_PATH = DESIGN_DIR / "picks-reference.png"
CROPPED_PATH = DESIGN_DIR / "picks-reference-cropped.png"
SCALED_1440_PATH = DESIGN_DIR / "picks-reference-1440.png"
REPORT_PATH = DESIGN_DIR / "tokens-report.md"

# Detected browser page area inside 1024x576 mockup (excluding browser chrome bar y=45..65)
CROP_BOX = (128, 66, 895, 555)
TARGET_WIDTH = 1440


def rgb_to_hex(rgb: tuple[int, int, int]) -> str:
    return "#{:02x}{:02x}{:02x}".format(*rgb)


def relative_luminance(rgb: tuple[int, int, int]) -> float:
    def channel(c: int) -> float:
        s = c / 255.0
        return s / 12.92 if s <= 0.04045 else ((s + 0.055) / 1.055) ** 2.4

    r, g, b = rgb
    return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)


def contrast_ratio(fg: tuple[int, int, int], bg: tuple[int, int, int]) -> float:
    l1 = relative_luminance(fg)
    l2 = relative_luminance(bg)
    lighter, darker = max(l1, l2), min(l1, l2)
    return (lighter + 0.05) / (darker + 0.05)


def median_sample(
    img: Image.Image, coords: list[tuple[int, int]]
) -> tuple[tuple[int, int, int], list[tuple[tuple[int, int], tuple[int, int, int]]]]:
    samples = []
    for x, y in coords:
        rgb = img.getpixel((x, y))
        samples.append(((x, y), rgb))
    rs = [s[1][0] for s in samples]
    gs = [s[1][1] for s in samples]
    bs = [s[1][2] for s in samples]
    med = (int(statistics.median(rs)), int(statistics.median(gs)), int(statistics.median(bs)))
    return med, samples


def main() -> None:
    full = Image.open(REF_PATH).convert("RGB")
    cropped = full.crop(CROP_BOX)
    cropped.save(CROPPED_PATH)

    scale = TARGET_WIDTH / cropped.width
    scaled_h = round(cropped.height * scale)
    scaled = cropped.resize((TARGET_WIDTH, scaled_h), Image.Resampling.LANCZOS)
    scaled.save(SCALED_1440_PATH)

    # Verified sample coordinates in CROPPED image (767 x 489)
    token_coords: dict[str, list[tuple[int, int]]] = {
        "bg-page-cream": [(40, 120), (40, 200), (720, 120), (60, 450), (400, 250)],
        "bg-announcement": [(180, 10), (240, 10), (500, 10), (600, 10), (680, 10)],
        "bg-hero-warm": [(380, 160), (680, 140), (720, 190), (200, 195), (400, 190)],
        "bg-card": [(290, 330), (410, 330), (530, 330), (310, 375), (430, 375)],
        "bg-trust-strip": [(200, 220), (350, 220), (450, 220), (550, 220), (600, 220)],
        "bg-store-strip": [(100, 472), (250, 472), (400, 472), (550, 472), (700, 472)],
        "btn-green-primary": [(140, 165), (180, 174), (200, 164), (410, 434), (520, 434)],
        "btn-gold-pill": [(580, 21), (600, 21), (610, 21), (625, 21), (640, 21)],
        "accent-gold": [(250, 77), (270, 77), (295, 77), (320, 77), (345, 77)],
        "badge-discount": [(280, 302), (310, 302), (400, 302), (415, 302), (510, 302)],
        "border-gold": [(200, 207), (320, 207), (450, 207), (550, 207), (450, 237)],
        "border-card": [(263, 360), (373, 360), (483, 360), (315, 452), (425, 452)],
        "text-primary": [(114, 102), (300, 415), (400, 415), (500, 415), (150, 268)],
        "text-muted": [(122, 125), (160, 125), (200, 125), (240, 125), (280, 125)],
    }

    results: dict[str, tuple[tuple[int, int, int], str, list]] = {}
    for name, coords in token_coords.items():
        med, samples = median_sample(cropped, coords)
        results[name] = (med, rgb_to_hex(med), samples)

    lines = [
        "# Picks Reference Token & Landmark Report",
        "",
        f"- Source: `design/picks-reference.png` ({full.width}x{full.height})",
        f"- Cropped page area: `{CROP_BOX}` -> `{cropped.width}x{cropped.height}` (`design/picks-reference-cropped.png`)",
        f"- 1440px scale factor: `{scale:.6f}` -> `{TARGET_WIDTH}x{scaled_h}` (`design/picks-reference-1440.png`)",
        "",
        "## Color Tokens (Median of 5 Samples)",
        "",
        "| Token | Median Hex | Median RGB | Sample Coordinates (cropped px) |",
        "|---|---|---|---|",
    ]
    for name, (med, hx, samples) in results.items():
        coord_str = ", ".join(f"`({x},{y})`={rgb_to_hex(rgb)}" for (x, y), rgb in samples)
        lines.append(f"| `--picks-{name}` | `{hx}` | `{med}` | {coord_str} |")

    bg_cream = results["bg-page-cream"][0]
    bg_card = results["bg-card"][0]
    green_btn = results["btn-green-primary"][0]
    gold_accent = results["accent-gold"][0]
    text_primary = results["text-primary"][0]
    text_muted = results["text-muted"][0]
    badge_bg = results["badge-discount"][0]

    lines.extend([
        "",
        "## WCAG AA Contrast Check",
        "",
        "| Pair | Foreground | Background | Ratio | AA Normal (4.5) | AA Large (3.0) |",
        "|---|---|---|---|---|---|",
    ])
    pairs = [
        ("Primary text on cream", text_primary, bg_cream),
        ("Muted text on cream", text_muted, bg_cream),
        ("Gold accent on cream", gold_accent, bg_cream),
        ("White text on green CTA", (255, 255, 255), green_btn),
        ("White text on discount badge", (255, 255, 255), badge_bg),
        ("Primary text on card", text_primary, bg_card),
    ]
    for label, fg, bg in pairs:
        ratio = contrast_ratio(fg, bg)
        lines.append(
            f"| {label} | `{rgb_to_hex(fg)}` | `{rgb_to_hex(bg)}` | **{ratio:.2f}:1** | "
            f"{'PASS' if ratio >= 4.5 else 'FAIL'} | {'PASS' if ratio >= 3.0 else 'FAIL'} |"
        )

    # Landmark boxes measured in cropped (767x489) and projected to 1440px width
    landmarks = [
        ("Announcement bar", 0, 31, 0, 767),
        ("Header", 31, 66, 111, 656),
        ("Hero headline", 68, 114, 111, 362),
        ("Hero CTA button", 159, 179, 111, 233),
        ("Trust strip", 207, 237, 111, 656),
        ("Section title & chips", 260, 282, 111, 656),
        ("Card grid (cards 2-4 base)", 290, 453, 248, 656),
        ("Store strip", 458, 489, 111, 656),
    ]
    lines.extend([
        "",
        "## 1440px Landmark Boxes (Scaled by 1.8774x)",
        "",
        "| Landmark | Cropped y..y2 (x..x2) | 1440px top | 1440px height | 1440px left | 1440px width |",
        "|---|---|---|---|---|---|",
    ])
    for label, y1, y2, x1, x2 in landmarks:
        lines.append(
            f"| {label} | `y={y1}..{y2}` (`x={x1}..{x2}`) | "
            f"`{round(y1 * scale)}px` | `{round((y2 - y1) * scale)}px` | "
            f"`{round(x1 * scale)}px` | `{round((x2 - x1) * scale)}px` |"
        )

    REPORT_PATH.write_text("\n".join(lines), encoding="utf-8")
    print(f"Updated {REPORT_PATH}")


if __name__ == "__main__":
    main()
