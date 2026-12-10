# Downscale the masters into favicon/apple/manifest sizes; write a multi-size .ico.
import sys
from PIL import Image
out = sys.argv[1]
fav = Image.open(f"{out}/master-favicon-512.png").convert("RGB")
app = Image.open(f"{out}/icon-512.png").convert("RGB")
fav.resize((16, 16), Image.LANCZOS).save(f"{out}/favicon-16.png", optimize=True)
fav.resize((32, 32), Image.LANCZOS).save(f"{out}/favicon-32.png", optimize=True)
fav.save(f"{out}/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48)])
# iOS rounds the corners itself; keep the mark inside the safe area.
app.resize((180, 180), Image.LANCZOS).save(f"{out}/apple-touch-icon.png", optimize=True)
app.resize((192, 192), Image.LANCZOS).save(f"{out}/icon-192.png", optimize=True)
app.save(f"{out}/icon-512.png", optimize=True)
Image.open(f"{out}/logo-square-400.png").convert("RGB").save(f"{out}/logo-square-400.png", optimize=True)
Image.open(f"{out}/og-image.png").convert("RGB").save(f"{out}/og-image.png", optimize=True)
print("ok")
