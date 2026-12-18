#!/usr/bin/env python3
"""Generate a What-If-style thumbnail (1280x720) without touching the video.

Dusk gradient background, big stroked title, and a stick figure doing the
episode's signature move (a step backward with a rewind arrow).

    python scripts/make_thumb.py <slug> "LINE ONE" "LINE TWO" [--out path]

Defaults to the episode title split across two lines.
"""
import argparse
import json
import math
import sys
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageFilter

W, H = 1280, 720
ROOT = Path(__file__).resolve().parent.parent
FONT_BOLD = "C:/Windows/Fonts/arialbd.ttf"
FONT_REG = "C:/Windows/Fonts/arial.ttf"


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def vgrad(w, h, stops):
    """stops: list of (pos 0..1, rgb)."""
    img = Image.new("RGB", (w, h))
    px = img.load()
    for y in range(h):
        t = y / (h - 1)
        for i in range(len(stops) - 1):
            p0, c0 = stops[i]
            p1, c1 = stops[i + 1]
            if p0 <= t <= p1:
                f = (t - p0) / (p1 - p0) if p1 > p0 else 0
                row = lerp(c0, c1, f)
                for x in range(w):
                    px[x, y] = row
                break
    return img


def font(path, size):
    return ImageFont.truetype(path, size)


def text_size(draw, s, f):
    b = draw.textbbox((0, 0), s, font=f)
    return b[2] - b[0], b[3] - b[1]


def draw_title(img, lines, top=90):
    """Big stroked title, auto-fit width, slight -3deg tilt."""
    d = ImageDraw.Draw(img)
    max_w = W * 0.62
    size = 150
    while size > 40:
        f = font(FONT_BOLD, size)
        widths = [text_size(d, ln, f)[0] for ln in lines]
        if max(widths) <= max_w:
            break
        size -= 4
    f = font(FONT_BOLD, size)
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    y = top
    for ln in lines:
        tw, th = text_size(ld, ln, f)
        x = 60
        # stroke then fill
        for dx in range(-8, 9, 2):
            for dy in (-8, 0, 8):
                if dx * dx + dy * dy <= 72:
                    ld.text((x + dx, y + dy), ln, font=f, fill=(20, 14, 40, 255))
        ld.text((x, y), ln, font=f, fill=(255, 244, 220, 255))
        y += int(size * 1.08)
    # accent underline bar
    ld.rectangle([62, y - int(size * 0.28), 62 + max(text_size(ld, l, f)[0] for l in lines), y - int(size * 0.28) + 10],
                 fill=(255, 176, 32, 255))
    # tilt the whole text layer slightly
    layer = layer.rotate(-3, resample=Image.BICUBIC, center=(W / 2, top + size))
    img.paste(layer, (0, 0), layer)


def stick_figure(img, cx, cy, scale=1.0, lean=-1):
    """Stick figure stepping backward (to the left), dusk-lit white."""
    d = ImageDraw.Draw(img, "RGBA")
    col = (245, 240, 230, 255)
    lw = max(4, int(9 * scale))
    s = scale

    def P(x, y):
        return (cx + x * s, cy + y * s)

    # head
    hx, hy = P(-30 * lean, -190)
    r = 34 * s
    d.ellipse([hx - r, hy - r, hx + r, hy + r], outline=col, width=lw)
    # eyes looking back over shoulder
    ex, ey = P(-30 * lean - 8 * s, -196 * s)
    d.ellipse([ex - 4 * s, ey - 4 * s, ex + 4 * s, ey + 4 * s], fill=(30, 25, 50, 255))
    # torso leaning back
    sh = P(-10 * lean, -150)
    hip = P(lean * 8, -70)
    d.line([sh, hip], fill=col, width=lw)
    # arms: one reaching back, one pumping forward-down
    d.line([sh, P(-70 * lean, -110)], fill=col, width=lw)          # back arm
    d.line([P(-70 * lean, -110), P(-95 * lean, -70)], fill=col, width=lw)
    d.line([sh, P(40 * lean, -105)], fill=col, width=lw)           # front arm
    d.line([P(40 * lean, -105), P(60 * lean, -140)], fill=col, width=lw)
    # legs: trailing leg back, leading leg forward-down (the "step back")
    d.line([hip, P(-55 * lean, 0)], fill=col, width=lw)            # back leg
    d.line([P(-55 * lean, 0), P(-85 * lean, 60)], fill=col, width=lw)
    d.line([hip, P(45 * lean, -5)], fill=col, width=lw)            # front leg
    d.line([P(45 * lean, -5), P(75 * lean, 55)], fill=col, width=lw)
    # shoes
    d.line([P(-85 * lean, 60), P(-105 * lean, 60)], fill=col, width=lw)
    d.line([P(75 * lean, 55), P(95 * lean, 55)], fill=col, width=lw)


def rewind_arrow(img, cx, cy, radius, color=(255, 176, 32, 255)):
    """Curved arrow around the figure suggesting rewinding time."""
    d = ImageDraw.Draw(img, "RGBA")
    box = [cx - radius, cy - radius * 1.15, cx + radius, cy + radius * 1.15]
    d.arc(box, start=200, end=20, fill=color, width=10)
    # arrowhead at the end (top-left area)
    ang = math.radians(20)
    tx = cx + radius * math.cos(ang)
    ty = cy - radius * 1.15 * math.sin(ang) * -1 if False else cy + (box[3] - cy) * math.sin(ang) * -1
    # simpler: place arrowhead manually at arc end point
    ex = cx + radius * math.cos(math.radians(20))
    ey = cy - radius * 0.0 + (box[3] - box[1]) / 2 * math.sin(math.radians(20))
    # compute properly on ellipse param
    rx = (box[2] - box[0]) / 2
    ry = (box[3] - box[1]) / 2
    a = math.radians(20)
    ex = cx + rx * math.cos(a)
    ey = cy - ry * math.sin(a)  # PIL arc angles go clockwise from 3 o'clock
    # tangent direction for arrowhead
    dx, dy = -rx * math.sin(a), -ry * math.cos(a)
    n = math.hypot(dx, dy) or 1
    ux, uy = dx / n, dy / n
    px_, py_ = -uy, ux
    tip = (ex + ux * 26, ey + uy * 26)
    b1 = (ex - ux * 14 + px_ * 14, ey - uy * 14 + py_ * 14)
    b2 = (ex - ux * 14 - px_ * 14, ey - uy * 14 - py_ * 14)
    d.polygon([tip, b1, b2], fill=color)


def basketball(img, x, y, r=46):
    d = ImageDraw.Draw(img, "RGBA")
    d.ellipse([x - r, y - r, x + r, y + r], fill=(222, 120, 40, 255), outline=(60, 30, 15, 255), width=5)
    d.line([x - r, y, x + r, y], fill=(60, 30, 15, 255), width=4)
    d.line([x, y - r, x, y + r], fill=(60, 30, 15, 255), width=4)
    d.arc([x - r, y - r, x + r, y + r], 200, 340, fill=(60, 30, 15, 255), width=4)
    d.arc([x - r, y - r, x + r, y + r], 20, 160, fill=(60, 30, 15, 255), width=4)


def vignette(img, strength=0.45):
    mask = Image.new("L", img.size, 0)
    md = ImageDraw.Draw(mask)
    md.ellipse([-W * 0.25, -H * 0.35, W * 1.25, H * 1.35], fill=255)
    mask = mask.filter(ImageFilter.GaussianBlur(120))
    dark = Image.new("RGB", img.size, (8, 6, 20))
    return Image.composite(img, dark, mask.point(lambda p: int(255 - (255 - p) * (1 - strength))))


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("lines", nargs="*", help="title lines (default: split episode title)")
    ap.add_argument("--out")
    a = ap.parse_args()

    ep_path = ROOT / "studio/src/episodes" / a.slug / "episode.json"
    title = json.loads(ep_path.read_text())["title"] if ep_path.exists() else a.slug
    if isinstance(title, list):
        title = title[0] if title else a.slug
    lines = a.lines or [title.upper()]
    if len(lines) == 1 and len(lines[0]) > 14:
        words = lines[0].split()
        mid = len(words) // 2
        lines = [" ".join(words[:mid]), " ".join(words[mid:])]

    # dusk gradient: deep indigo top -> plum -> warm horizon glow
    img = vgrad(W, H, [
        (0.0, (26, 18, 56)),
        (0.55, (58, 32, 84)),
        (0.8, (122, 58, 92)),
        (1.0, (40, 24, 52)),
    ])
    # horizon glow band
    glow = Image.new("RGBA", img.size, (0, 0, 0, 0))
    gd = ImageDraw.Draw(glow)
    gd.rectangle([0, int(H * 0.72), W, H], fill=(255, 150, 60, 60))
    glow = glow.filter(ImageFilter.GaussianBlur(80))
    img = Image.alpha_composite(img.convert("RGBA"), glow).convert("RGB")
    # stars
    import random
    random.seed(7)
    sd = ImageDraw.Draw(img, "RGBA")
    for _ in range(90):
        x, y = random.randint(0, W), random.randint(0, int(H * 0.6))
        r = random.uniform(0.6, 2.2)
        sd.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, random.randint(60, 200)))

    draw_title(img, lines)

    # ground line
    d = ImageDraw.Draw(img, "RGBA")
    d.line([0, int(H * 0.86), W, int(H * 0.86)], fill=(20, 14, 40, 180), width=4)

    # figure on right, stepping backward toward the title
    stick_figure(img, cx=int(W * 0.68), cy=int(H * 0.80), scale=1.15, lean=1)
    rewind_arrow(img, cx=int(W * 0.60), cy=int(H * 0.52), radius=210)
    basketball(img, int(W * 0.86), int(H * 0.72), r=52)
    # motion ticks behind figure
    for i, yy in enumerate(range(int(H * 0.55), int(H * 0.85), 46)):
        d.line([int(W * 0.52) - i * 8, yy, int(W * 0.52) - i * 8 - 34, yy],
               fill=(255, 176, 32, 140 - i * 12), width=6)

    img = vignette(img.convert("RGB"))

    # "WHAT IF" eyebrow, bottom-left
    d = ImageDraw.Draw(img)
    f = font(FONT_REG, 34)
    d.text((64, H - 84), "WHAT IF", font=f, fill=(255, 200, 120, 255))
    d.text((64 + text_size(d, "WHAT IF", f)[0] + 14, H - 84),
           "— a story that could happen", font=f, fill=(230, 220, 240, 200))

    out = Path(a.out) if a.out else ROOT / "studio/out" / a.slug / f"{a.slug}-thumb.png"
    out.parent.mkdir(parents=True, exist_ok=True)
    img.save(out, "PNG")
    print(out)


if __name__ == "__main__":
    main()
