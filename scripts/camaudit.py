# Audit every shot's camT(cx, cy, s) against its set's painted bounds.
# A frame shows world [cx-960/s, cx+960/s] x [cy-540/s, cy+540/s]; anything outside the
# set's coverage shows the episode bg (#0E0C1E) as black margins.
# Run from studio/:  python ../scripts/camaudit.py
import re, sys, os, json

SLUG = sys.argv[1] if len(sys.argv) > 1 else 'rules'
SHOTS_DIR = os.path.join(os.path.dirname(__file__), '..', 'studio', 'src', 'episodes', SLUG, 'shots')

# set name -> (minX, minY, maxX, maxY) world coverage
SETS = {
    # engine Classroom: one-point-perspective room, near plane projects to this rect
    'Cls': (-1020, -618, 2820, 1270), 'Classroom': (-1020, -618, 2820, 1270),
    'Yard': (-400, -400, 2400, 1500), 'Gate': (-400, -400, 2400, 1500),
    'Infirmary': (-400, -400, 2400, 1500), 'Canteen': (-400, -400, 2400, 1500),
    'Hallway': (-400, -400, 2400, 1500), 'Stairwell': (-400, -400, 2400, 1500),
    # stepback custom sets: all paint the full overscan rect
    'Hall': (-400, -400, 2400, 1500), 'Gym': (-400, -400, 2400, 1500),
    'Street': (-400, -400, 2400, 1500), 'Bleachers': (-400, -400, 2400, 1500),
    'Cls2': (-1020, -618, 2820, 1270), 'Classroom2': (-1020, -618, 2820, 1270),
}
SET_RE = re.compile(r'<(Cls2|Classroom2|Cls|Classroom|Yard|Gate|Infirmary|Canteen|Hallway|Stairwell|Hall|Gym|Street|Bleachers)\b')

def parse_kf(arg):
    """arg like kf(t, [[0, 1.2], [len, 1.3]]) -> list of keyframe values (2nd of each pair)."""
    pairs = re.findall(r'\[\s*[^,\[\]]+?\s*,\s*([^\[\]]+?)\s*\]', arg)
    out = []
    for v in pairs:
        v = v.strip()
        try:
            out.append(float(v))
        except ValueError:
            return None  # non-literal value -> manual check
    return out or None

def num(arg):
    try:
        return float(arg.strip())
    except ValueError:
        return None

def eval_series(block, arg):
    """Return list of float samples for a camT argument (number, kf(), or var)."""
    arg = arg.strip()
    # strip trailing expressions like + camShake.x
    arg = re.sub(r'\s*\+.*$', '', arg).strip()
    n = num(arg)
    if n is not None:
        return [n]
    if arg.startswith('kf('):
        vals = parse_kf(arg)
        return vals
    # identifier -> find `const id = kf(...)` or `const id = <num>` in block
    m = re.search(r'const\s+' + re.escape(arg) + r'\s*=\s*(kf\(t,\s*\[\[.*?\]\]\)|[-\d.]+)', block, re.S)
    if m:
        rhs = m.group(1)
        if rhs.startswith('kf('):
            return parse_kf(rhs)
        return [float(rhs)]
    return None

def samples(series):
    """kf keys are linear-interpolated; sample keys + segment midpoints."""
    if series is None or len(series) == 0:
        return []
    if len(series) == 1:
        return series
    pts = list(series)
    mid = [(a + b) / 2 for a, b in zip(series, series[1:])]
    return pts + mid

def main():
    bad = []
    for fn in sorted(os.listdir(SHOTS_DIR)):
        if not fn.endswith('.tsx') or fn == 'common.tsx':
            continue
        src = open(os.path.join(SHOTS_DIR, fn), encoding='utf-8').read()
        # split into shot blocks
        parts = re.split(r'(?=export const P\dS\d+)', src)
        for blk in parts:
            m = re.match(r'export const (P\dS\d+)', blk)
            if not m:
                continue
            shot = m.group(1)
            sm = SET_RE.search(blk)
            if not sm:
                continue
            setname = sm.group(1)
            bounds = SETS.get(setname)
            if not bounds:
                continue
            # find camT(...) — may span lines; grab balanced-ish chunk
            cm = re.search(r'camT\(', blk)
            if not cm:
                bad.append((shot, setname, 'NO camT', ''))
                continue
            # take text from camT( to the matching close — approx: up to '\n    )' or ')}' ;
            # simpler: take next 800 chars and split top-level commas
            chunk = blk[cm.end():cm.end() + 1200]
            # find the three arguments by scanning for kf( / number / ident at depth 0
            args, depth, cur, i = [], 0, '', 0
            while i < len(chunk):
                ch = chunk[i]
                if ch in '([{':
                    depth += 1
                elif ch in ')]}':
                    if depth == 0:
                        break
                    depth -= 1
                if ch == ',' and depth == 0:
                    args.append(cur); cur = ''; i += 1; continue
                cur += ch; i += 1
                if len(args) == 2 and depth == 0 and ch == ')':
                    # third arg may continue; keep scanning until depth returns below 0 handled above
                    pass
            if cur.strip():
                args.append(cur)
            if len(args) < 3:
                bad.append((shot, setname, f'parse fail args={len(args)}', chunk[:120].replace('\n', ' ')))
                continue
            cx = samples(eval_series(blk, args[0]))
            cy = samples(eval_series(blk, args[1]))
            s = samples(eval_series(blk, args[2]))
            if not cx or not cy or not s:
                bad.append((shot, setname, 'nonliteral cam', args[0][:60]))
                continue
            minx, miny, maxx, maxy = bounds
            worst = None
            for sv in samples(s):
                for xv in samples(cx):
                    for yv in samples(cy):
                        l, r = xv - 960 / sv, xv + 960 / sv
                        tp, bt = yv - 540 / sv, yv + 540 / sv
                        viol = max(minx - l, r - maxx, miny - tp, bt - maxy, 0)
                        if viol > worst[0] if worst else viol > 0:
                            worst = (viol, sv, xv, yv, l, r, tp, bt)
            if worst and worst[0] > 0.5:
                bad.append((shot, setname, f'viol {worst[0]:.0f}px s={worst[1]:.2f} cx={worst[2]:.0f} cy={worst[3]:.0f} frame=({worst[4]:.0f},{worst[5]:.0f})x({worst[6]:.0f},{worst[7]:.0f}) vs {bounds}', ''))
    for b in bad:
        print(f'{b[0]:8} {b[1]:10} {b[2]}')
    print(f'\n{len(bad)} flagged')

if __name__ == '__main__':
    main()
