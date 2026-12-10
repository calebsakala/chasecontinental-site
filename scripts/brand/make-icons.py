"""Build the site's tab, phone and app icons from the site logo.

usage: python3 scripts/brand/make-icons.py [logo.png] [public dir]
defaults: public/static/images/cc-logo-mark.png and public/

The logo is the glossy "CC" mark the site has always used (1024x1024 RGBA with
transparent padding). Tab icons stay transparent, as the old favicon was; the
phone/app icons and the JSON-LD logo sit on white, because iOS fills
transparency with black and the dark mark would disappear.
"""
import sys
from pathlib import Path

from PIL import Image

logo_path = Path(sys.argv[1] if len(sys.argv) > 1 else "public/static/images/cc-logo-mark.png")
public = Path(sys.argv[2] if len(sys.argv) > 2 else "public")

mark = Image.open(logo_path).convert("RGBA")
mark = mark.crop(mark.getbbox())  # trim the transparent padding


def tile(size: int, mark_width: float, background) -> Image.Image:
    """Square canvas with the mark centred at `mark_width` of the side."""
    canvas = Image.new("RGBA", (size, size), background)
    w = round(size * mark_width)
    h = round(w * mark.height / mark.width)
    scaled = mark.resize((w, h), Image.LANCZOS)
    canvas.alpha_composite(scaled, ((size - w) // 2, (size - h) // 2))
    return canvas


CLEAR = (0, 0, 0, 0)
WHITE = (255, 255, 255, 255)

# Tab icons: as large as possible, transparent like the old favicon.
tab = tile(512, 0.96, CLEAR)
tab.resize((16, 16), Image.LANCZOS).save(public / "favicon-16.png", optimize=True)
tab.resize((32, 32), Image.LANCZOS).save(public / "favicon-32.png", optimize=True)
tab.save(public / "favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])

# Phone and app icons: white, mark inside the maskable safe zone (80% circle).
app = tile(1024, 0.62, WHITE).convert("RGB")
app.resize((180, 180), Image.LANCZOS).save(public / "apple-touch-icon.png", optimize=True)
app.resize((192, 192), Image.LANCZOS).save(public / "icon-192.png", optimize=True)
app.resize((512, 512), Image.LANCZOS).save(public / "icon-512.png", optimize=True)

# Square logo for the Organization JSON-LD.
(public / "brand").mkdir(exist_ok=True)
tile(800, 0.72, WHITE).convert("RGB").resize((400, 400), Image.LANCZOS).save(
    public / "brand" / "logo-square-400.png", optimize=True
)
print("icons written to", public)
