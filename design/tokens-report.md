# Picks Reference Token & Landmark Report

- Source: `design/picks-reference.png` (1024x576)
- Cropped page area: `(128, 66, 895, 555)` -> `767x489` (`design/picks-reference-cropped.png`)
- 1440px scale factor: `1.877445` -> `1440x918` (`design/picks-reference-1440.png`)

## Color Tokens (Median of 5 Samples)

| Token | Median Hex | Median RGB | Sample Coordinates (cropped px) |
|---|---|---|---|
| `--picks-bg-page-cream` | `#fcfbf6` | `(252, 251, 246)` | `(40,120)`=#fcfbf7, `(40,200)`=#fbfaf6, `(720,120)`=#f3ecd9, `(60,450)`=#fcfbf6, `(400,250)`=#fcfbf6 |
| `--picks-bg-announcement` | `#fafafa` | `(250, 250, 250)` | `(180,10)`=#fafafa, `(240,10)`=#ffffff, `(500,10)`=#f8f2e6, `(600,10)`=#eed087, `(680,10)`=#ffffff |
| `--picks-bg-hero-warm` | `#f5f1e6` | `(245, 241, 230)` | `(380,160)`=#f7f3e8, `(680,140)`=#f4eddb, `(720,190)`=#f3ebd8, `(200,195)`=#fbf7ee, `(400,190)`=#f5f1e6 |
| `--picks-bg-card` | `#f8f4eb` | `(248, 244, 235)` | `(290,330)`=#f8f4eb, `(410,330)`=#f8f4eb, `(530,330)`=#fefdf9, `(310,375)`=#f8f4eb, `(430,375)`=#f8f4eb |
| `--picks-bg-trust-strip` | `#d8d4c9` | `(216, 212, 201)` | `(200,220)`=#d8d4c9, `(350,220)`=#d4d2c5, `(450,220)`=#f2ecde, `(550,220)`=#f7ebdf, `(600,220)`=#797365 |
| `--picks-bg-store-strip` | `#fdfaf1` | `(253, 250, 241)` | `(100,472)`=#fbfaf5, `(250,472)`=#fcfcf4, `(400,472)`=#fefaf1, `(550,472)`=#fefaf1, `(700,472)`=#fdf9f0 |
| `--picks-btn-green-primary` | `#1b6d56` | `(27, 109, 86)` | `(140,165)`=#1d6c56, `(180,174)`=#164f3c, `(200,164)`=#196d55, `(410,434)`=#1b8668, `(520,434)`=#faf6ed |
| `--picks-btn-gold-pill` | `#f1d081` | `(241, 208, 129)` | `(580,21)`=#e4c26b, `(600,21)`=#f5dc88, `(610,21)`=#f7dd92, `(625,21)`=#f1d081, `(640,21)`=#dcb45c |
| `--picks-accent-gold` | `#b29c62` | `(178, 156, 98)` | `(250,77)`=#fff5d1, `(270,77)`=#af9c62, `(295,77)`=#ac9142, `(320,77)`=#b28c4d, `(345,77)`=#f6eada |
| `--picks-badge-discount` | `#bd9853` | `(189, 152, 83)` | `(280,302)`=#ab8640, `(310,302)`=#b99153, `(400,302)`=#ebb15d, `(415,302)`=#bd9852, `(510,302)`=#f8f4eb |
| `--picks-border-gold` | `#e9ddc3` | `(233, 221, 195)` | `(200,207)`=#d7c8a9, `(320,207)`=#eddfc5, `(450,207)`=#f1e1c7, `(550,207)`=#d8cdad, `(450,237)`=#e9ddc3 |
| `--picks-border-card` | `#fcfbf6` | `(252, 251, 246)` | `(263,360)`=#f8f4eb, `(373,360)`=#fdfcf7, `(483,360)`=#f8f4eb, `(315,452)`=#fefbf6, `(425,452)`=#fcfbf6 |
| `--picks-text-primary` | `#191917` | `(25, 25, 23)` | `(114,102)`=#0a0a08, `(300,415)`=#fffdff, `(400,415)`=#0f0f0f, `(500,415)`=#f8f9fb, `(150,268)`=#191917 |
| `--picks-text-muted` | `#5a5b56` | `(90, 91, 86)` | `(122,125)`=#4f4e4a, `(160,125)`=#5a5b56, `(200,125)`=#54514a, `(240,125)`=#f4f1ec, `(280,125)`=#f8f4e9 |

## WCAG AA Contrast Check

| Pair | Foreground | Background | Ratio | AA Normal (4.5) | AA Large (3.0) |
|---|---|---|---|---|---|
| Primary text on cream | `#191917` | `#fcfbf6` | **16.99:1** | PASS | PASS |
| Muted text on cream | `#5a5b56` | `#fcfbf6` | **6.61:1** | PASS | PASS |
| Gold accent on cream | `#b29c62` | `#fcfbf6` | **2.59:1** | FAIL | FAIL |
| White text on green CTA | `#ffffff` | `#1b6d56` | **6.23:1** | PASS | PASS |
| White text on discount badge | `#ffffff` | `#bd9853` | **2.70:1** | FAIL | FAIL |
| Primary text on card | `#191917` | `#f8f4eb` | **16.04:1** | PASS | PASS |

## 1440px Landmark Boxes (Scaled by 1.8774x)

| Landmark | Cropped y..y2 (x..x2) | 1440px top | 1440px height | 1440px left | 1440px width |
|---|---|---|---|---|---|
| Announcement bar | `y=0..31` (`x=0..767`) | `0px` | `58px` | `0px` | `1440px` |
| Header | `y=31..66` (`x=111..656`) | `58px` | `66px` | `208px` | `1023px` |
| Hero headline | `y=68..114` (`x=111..362`) | `128px` | `86px` | `208px` | `471px` |
| Hero CTA button | `y=159..179` (`x=111..233`) | `299px` | `38px` | `208px` | `229px` |
| Trust strip | `y=207..237` (`x=111..656`) | `389px` | `56px` | `208px` | `1023px` |
| Section title & chips | `y=260..282` (`x=111..656`) | `488px` | `41px` | `208px` | `1023px` |
| Card grid (cards 2-4 base) | `y=290..453` (`x=248..656`) | `544px` | `306px` | `466px` | `766px` |
| Store strip | `y=458..489` (`x=111..656`) | `860px` | `58px` | `208px` | `1023px` |