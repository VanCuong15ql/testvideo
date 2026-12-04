# Check rendered frames for the episode bg (#0E0C1E) showing as black margins.
# Samples the outer border ring of each PNG; flags frames where a large contiguous
# stretch of one edge is uniformly the bg color (set art is never that flat).
# Run from studio/:  python ../scripts/bordercheck.py [frames_dir]
import sys, os
from PIL import Image

BG = (14, 12, 30)
DIR = sys.argv[1] if len(sys.argv) > 1 else os.path.join(os.path.dirname(__file__), '..', 'studio', 'out', 'rules', 'frames')
BAND = 10  # px of border to sample

def is_bg(px):
    r, g, b = px[0], px[1], px[2]
    return abs(r - BG[0]) <= 6 and abs(g - BG[1]) <= 6 and abs(b - BG[2]) <= 6

def edge_bad(im, side):
    w, h = im.size
    if side == 'top':
        coords = [(x, y) for y in range(BAND) for x in range(0, w, 4)]
    elif side == 'bottom':
        coords = [(x, y) for y in range(h - BAND, h) for x in range(0, w, 4)]
    elif side == 'left':
        coords = [(x, y) for x in range(BAND) for y in range(0, h, 4)]
    else:
        coords = [(x, y) for x in range(w - BAND, w) for y in range(0, h, 4)]
    n = sum(1 for x, y in coords if is_bg(im.getpixel((x, y))))
    return n / max(len(coords), 1)

bad = []
for fn in sorted(os.listdir(DIR)):
    if not fn.lower().endswith(('.png', '.jpg')):
        continue
    im = Image.open(os.path.join(DIR, fn)).convert('RGB')
    scores = {s: edge_bad(im, s) for s in ('top', 'bottom', 'left', 'right')}
    worst = max(scores.values())
    if worst > 0.5:
        bad.append((fn, {k: round(v, 2) for k, v in scores.items()}))

for fn, sc in bad:
    print(fn, sc)
print(f'\n{len(bad)} frames with >50% bg on an edge')
