"""Genera el QR de la web (PNG y SVG) en ~/regalo-web-qr/.

Uso:  .venv/bin/python tools/qr.py https://alejandrlucena.github.io/<repo>/
"""
import sys
from pathlib import Path
import qrcode
import qrcode.image.svg

url = sys.argv[1]
out = Path.home() / "regalo-web-qr"
out.mkdir(exist_ok=True)

qr = qrcode.QRCode(error_correction=qrcode.constants.ERROR_CORRECT_H, box_size=20, border=3)
qr.add_data(url)
qr.make(fit=True)
qr.make_image(fill_color="#7a3e48", back_color="#fffaf6").save(out / "qr.png")
qrcode.make(url, image_factory=qrcode.image.svg.SvgPathImage, box_size=20).save(out / "qr.svg")
print(f"QR -> {out}/qr.png y {out}/qr.svg")
