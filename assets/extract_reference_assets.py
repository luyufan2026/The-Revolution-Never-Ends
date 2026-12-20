"""Extract project reference photographs from the 16 user-supplied screenshots.

Usage: python3 assets/extract_reference_assets.py /path/to/TemporaryItems
These are reference crops with unverified underlying rights, not original photos.
"""
from pathlib import Path
from PIL import Image, ImageOps
import sys

base = Path(__file__).parent
source = Path(sys.argv[1])
# Crops use normalized bounds, excluding source headings and social UI.
SPECS = {
    'janus-cover.webp': ('23.36.42', (.110, .172, .519, .900)),
    'underground-1970.webp': ('23.36.57', (.031, .301, .325, .831)),
    'archive-2020.webp': ('23.37.10', (.670, .191, .975, .772)),
    'paper-texture.webp': ('23.37.24', (.080, .250, .920, .880)),
    'revolution-square.webp': ('23.37.36', (.345, .181, .650, .782)),
    'printing-press.webp': ('23.37.49', (.024, .177, .942, .921)),
    'censored-press.webp': ('23.39.05', (.653, .196, .953, .706)),
    'industrial-workers.webp': ('23.39.14', (.033, .231, .486, .841)),
    'public-services.webp': ('23.39.23', (.591, .576, .952, .789)),
    'market-district.webp': ('23.39.23', (.028, .098, .574, .843)),
    'industrial-warehouse.webp': ('23.39.23', (.587, .105, .953, .465)),
    'constitutional-chamber.webp': ('23.39.35', (.020, .217, .470, .790)),
    'surveillance-city.webp': ('23.39.49', (.018, .103, .560, .892)),
    'founding-document.webp': ('23.37.24', (.190, .212, .580, .904)),
    'constitution-paper.webp': ('23.37.24', (.460, .212, .850, .904)),
    'archive-collage.webp': ('23.40.35', (.024, .200, .306, .796)),
    'monument-2070.webp': ('23.40.49', (.032, .170, .550, .832)),
}

for filename, (stamp, bounds) in SPECS.items():
    path = next(source.glob(f'NSIRD_screencaptureui_*/螢幕截圖 2026-11-17 {stamp}.png'))
    im = Image.open(path).convert('RGB')
    w, h = im.size
    crop = im.crop(tuple(round(v * (w if i % 2 == 0 else h)) for i, v in enumerate(bounds)))
    if filename not in {'paper-texture.webp', 'founding-document.webp', 'constitution-paper.webp'}:
        crop = ImageOps.grayscale(crop).convert('RGB')
    ratios = {
        'janus-cover.webp': 4/5, 'underground-1970.webp': 16/9,
        'archive-2020.webp': 16/9, 'revolution-square.webp': 16/9,
        'printing-press.webp': 4/3, 'censored-press.webp': 4/3,
        'industrial-workers.webp': 4/3, 'constitutional-chamber.webp': 16/9,
        'founding-document.webp': 3/4, 'constitution-paper.webp': 3/4,
        'monument-2070.webp': 16/9, 'archive-collage.webp': 16/9,
    }
    if filename in ratios:
        ratio = ratios[filename]
        cw, ch = crop.size
        ow, oh = (min(cw, round(ch*ratio)), min(ch, round(cw/ratio)))
        crop = ImageOps.fit(crop, (ow, oh), Image.Resampling.LANCZOS)
    # Retain honest source resolution. No synthetic detail or AI replacement.
    crop.thumbnail((1600, 1400), Image.Resampling.LANCZOS)
    crop.save(base / 'images' / filename, 'WEBP', quality=88, method=6)
    print(filename, crop.size)
