"""Generates favicon set + OG image (1200x630). Run: python3 scripts/make-icons.py"""
import math
import random
from PIL import Image, ImageDraw, ImageFont

BG = (7, 8, 10)


def planet(size, ring=True, ss=3):
    """Square RGBA shaded ringed planet on transparent background."""
    S = size * ss
    cx = cy = S / 2
    r = S * 0.27
    img = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    px = img.load()
    lx, ly, lz = -0.55, -0.6, 0.58
    n = math.sqrt(lx * lx + ly * ly + lz * lz)
    lx, ly, lz = lx / n, ly / n, lz / n
    x0, x1 = int(cx - r - 1), int(cx + r + 2)
    for y in range(x0, x1):
        for x in range(x0, x1):
            dx, dy = (x - cx) / r, (y - cy) / r
            d2 = dx * dx + dy * dy
            if d2 >= 1:
                continue
            dz = math.sqrt(1 - d2)
            lit = max(0.0, dx * lx + dy * ly + dz * lz)
            band = 0.5 + 0.5 * math.sin(dy * 9 + math.sin(dx * 3) * 0.8)
            v = 0.06 + 0.88 * (lit ** 0.9)
            base = 0.78 + 0.22 * band
            c = v * base
            rim = ((1 - dz) ** 3) * 0.2
            px[x, y] = (
                int(min(255, 236 * c + rim * 120)),
                int(min(255, 233 * c + rim * 140)),
                int(min(255, 226 * c + rim * 170)),
                255,
            )
    mask = Image.new("L", (S, S), 0)
    ImageDraw.Draw(mask).ellipse([cx - r, cy - r, cx + r, cy + r], fill=255)
    img.putalpha(mask)

    out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    if ring:
        rl = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        d = ImageDraw.Draw(rl)
        rx, ry = S * 0.46, S * 0.115
        w = max(2, int(S * 0.015))
        d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], outline=(200, 210, 222, 235), width=w)
        d.ellipse(
            [cx - rx * 0.88, cy - ry * 0.88, cx + rx * 0.88, cy + ry * 0.88],
            outline=(200, 210, 222, 95),
            width=max(1, w // 2),
        )
        rl = rl.rotate(20, resample=Image.BICUBIC, center=(cx, cy))
        front = Image.new("L", (S, S), 0)
        ImageDraw.Draw(front).rectangle([0, cy, S, S], fill=255)
        front = front.rotate(20, resample=Image.BICUBIC, center=(cx, cy))
        out.alpha_composite(rl)
        out.alpha_composite(img)
        fr = rl.copy()
        fr.putalpha(Image.composite(rl.split()[3], Image.new("L", (S, S), 0), front))
        out.alpha_composite(fr)
    else:
        out.alpha_composite(img)
    return out.resize((size, size), Image.LANCZOS)


def icon(size, rounded=True):
    base = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    bg = Image.new("RGBA", (size, size), BG + (255,))
    m = Image.new("L", (size * 4, size * 4), 0)
    ImageDraw.Draw(m).rounded_rectangle(
        [0, 0, size * 4 - 1, size * 4 - 1],
        radius=size * 4 * (0.22 if rounded else 0),
        fill=255,
    )
    m = m.resize((size, size), Image.LANCZOS)
    bg.putalpha(m)
    base.alpha_composite(bg)
    p = planet(size, ring=size >= 32)
    k = 1.5
    big = p.resize((int(size * k), int(size * k)), Image.LANCZOS)
    o = (size - big.width) // 2
    tile = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    if o >= 0:
        tile.alpha_composite(big, (o, o))
    else:
        tile.alpha_composite(big.crop((-o, -o, -o + size, -o + size)), (0, 0))
    base.alpha_composite(tile)
    base.putalpha(Image.composite(base.split()[3], Image.new("L", (size, size), 0), m))
    return base


icon(512).save("public/icon-512.png")
icon(192).save("public/icon-192.png")
icon(180, rounded=False).save("public/apple-touch-icon.png")
icon(32).save("public/favicon-32.png")
icon(256).save("public/favicon.ico", sizes=[(16, 16), (32, 32), (48, 48), (64, 64)])

# OG image 1200x630: clean left typography column, planet anchored safely on the right with zero text overlap
W, H = 1200, 630
og = Image.new("RGBA", (W, H), BG + (255,))
rnd = random.Random(416)
d = ImageDraw.Draw(og)
for _ in range(280):
    x, y = rnd.randrange(W), rnd.randrange(H)
    b = int(65 + (rnd.random() ** 3.5) * 185)
    s = 1 if rnd.random() < 0.92 else 2
    d.ellipse([x, y, x + s, y + s], fill=(b, b, max(0, b - 4), 255))

pl = planet(640)
og.alpha_composite(pl, (635, (H - 640) // 2))

fb = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", 112)
fs = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 30)
fm = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf", 20)
d = ImageDraw.Draw(og)
d.text((88, 178), "realice", font=fb, fill=(240, 238, 233, 255))
d.text((92, 326), "uk developer & r6 animator.", font=fs, fill=(178, 184, 194, 255))
d.text((92, 370), "systems bridges, web apps and bots.", font=fs, fill=(130, 136, 146, 255))
d.text((92, 524), "icecreamplayzyt.github.io/Portfolio", font=fm, fill=(92, 98, 108, 255))
og.convert("RGB").save("public/og.png", optimize=True)

# Clean crisp SVG favicon with back ring, lit sphere gradient, and front ring
svg = """<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <radialGradient id="p" cx="35%" cy="30%" r="72%">
      <stop offset="0%" stop-color="#f0eee9"/>
      <stop offset="62%" stop-color="#9ca3ad"/>
      <stop offset="100%" stop-color="#14171c"/>
    </radialGradient>
    <clipPath id="front">
      <rect x="0" y="32" width="64" height="32"/>
    </clipPath>
  </defs>
  <rect width="64" height="64" rx="14" fill="#07080a"/>
  <g transform="rotate(-20 32 32)">
    <ellipse cx="32" cy="32" rx="26" ry="7.2" fill="none" stroke="#c8d2de" stroke-width="2.2" opacity="0.65"/>
  </g>
  <circle cx="32" cy="32" r="15.5" fill="url(#p)"/>
  <g transform="rotate(-20 32 32)" clip-path="url(#front)">
    <ellipse cx="32" cy="32" rx="26" ry="7.2" fill="none" stroke="#dce4ee" stroke-width="2.4"/>
  </g>
</svg>
"""
open("public/favicon.svg", "w").write(svg)
