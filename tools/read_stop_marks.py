"""Convert red dots on a marked copy of survey/stop-marking-map.png into WGS-84 coordinates.

Usage:  python tools/read_stop_marks.py [survey/stop-marking-map-marked.png]
Prints one line per red blob (pixel centre, lat, lon, size) and writes
survey/marks/dot_NN.png crops so the hand-written stop number next to each dot
can be read and matched to a stop ID.
"""
import json, math, pathlib, sys
from collections import deque
import numpy as np
from PIL import Image

ROOT = pathlib.Path(__file__).resolve().parent.parent
meta = json.loads((ROOT / 'survey/stop-marking-map.meta.json').read_text(encoding='utf-8'))
src = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else ROOT / 'survey/stop-marking-map-marked.png'
im = Image.open(src).convert('RGB')
if im.size != (meta['width'], meta['height']):
    sys.exit(f"Image is {im.size}, expected {(meta['width'], meta['height'])}: it was cropped or resized. "
             "Use the registration crosses to re-register before reading coordinates.")
a = np.asarray(im).astype(int)
mask = (a[..., 0] > 180) & (a[..., 1] < 90) & (a[..., 2] < 90)
seen = np.zeros_like(mask)
H, W = mask.shape
blobs = []
for y0, x0 in zip(*np.nonzero(mask)):
    if seen[y0, x0]: continue
    q = deque([(y0, x0)]); seen[y0, x0] = True; px = []
    while q:
        y, x = q.popleft(); px.append((y, x))
        for dy in (-1, 0, 1):
            for dx in (-1, 0, 1):
                ny, nx = y + dy, x + dx
                if 0 <= ny < H and 0 <= nx < W and mask[ny, nx] and not seen[ny, nx]:
                    seen[ny, nx] = True; q.append((ny, nx))
    if len(px) >= 12:  # ignore stray anti-aliasing specks
        ys, xs = zip(*px); blobs.append((sum(xs) / len(xs), sum(ys) / len(ys), len(px)))
kx = math.cos(math.radians(meta['lat0']))
out = ROOT / 'survey/marks'; out.mkdir(exist_ok=True)
rows = []
for i, (x, y, n) in enumerate(sorted(blobs, key=lambda b: (b[1], b[0])), 1):
    lat = meta['max_lat'] - y * meta['metres_per_pixel'] / meta['metres_per_degree']
    lon = meta['min_lon'] + x * meta['metres_per_pixel'] / (kx * meta['metres_per_degree'])
    rows.append({'dot': i, 'x': round(x, 1), 'y': round(y, 1), 'lat': round(lat, 7), 'lon': round(lon, 7), 'pixels': n})
    im.crop((int(x) - 160, int(y) - 120, int(x) + 160, int(y) + 120)).save(out / f'dot_{i:02d}.png')
    print(f"dot {i:2d}  px=({x:7.1f},{y:7.1f})  lat={lat:.7f}  lon={lon:.7f}  size={n}px")
(out / 'dots.json').write_text(json.dumps(rows, indent=2), encoding='utf-8')
print(f'{len(rows)} dot(s); crops in {out}')
