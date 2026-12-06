"""Build the scenery round the campus: hills, roads, water and land cover, fading into cloud.

Usage: python tools/build_surroundings.py   (after tools/build_geography.py)

The owner asked for the terrain nearby, "like the mountains and other roads", that need not lead
anywhere and may end in cloud "like in games where an area hasn't been unlocked" (Prompt 13,
decision D28). Everything here is scenery only: nothing is selectable, searchable or routable,
no off-campus buildings are drawn, and nothing is invented:

- terrain: SRTM 30 m sampled every 75 m (data-raw/dem/srtm30m_surroundings.json), smoothed;
- roads, water and land cover: OpenStreetMap (data-raw/osm/osm_surroundings_wide_*.json);
- the "frontier": an ellipse round the campus beyond which everything fades into cloud.

Writes src/data/geography/surroundings.generated.json.
"""
import json, math, pathlib, time

import numpy as np
from matplotlib.path import Path

ROOT = pathlib.Path(__file__).resolve().parent.parent
DEM = json.loads((ROOT / 'data-raw/dem/srtm30m_surroundings.json').read_text(encoding='utf-8'))
OSM_FILE = sorted((ROOT / 'data-raw/osm').glob('osm_surroundings_wide_*.json'))[-1]
OSM = json.loads(OSM_FILE.read_text(encoding='utf-8'))
GEO = json.loads((ROOT / 'src/data/geography/campus.generated.json').read_text(encoding='utf-8'))
OUT = ROOT / 'src/data/geography/surroundings.generated.json'

ORIGIN_LAT, ORIGIN_LON = GEO['meta']['origin']['lat'], GEO['meta']['origin']['lon']
M_PER_DEG = GEO['meta']['metresPerDegree']
KX = math.cos(math.radians(ORIGIN_LAT))
BASE = GEO['terrain']['baseElevationM']
CLIP_BUFFER_M = 12.0  # same as tools/build_geography.py: campus ways reach 12 m past the outlines
COVER_STEP_M = 40.0
B = GEO['bounds']
CENTRE = ((B['minX'] + B['maxX']) / 2, (B['minZ'] + B['maxZ']) / 2)
# The frontier: fully clear inside CLEAR, faded into cloud by FOGGED (fractions of the radii).
RADII = (2750.0, 2750.0)
CLEAR, FOGGED = 0.6, 0.97


def to_local(lat, lon):
    return ((lon - ORIGIN_LON) * KX * M_PER_DEG, (ORIGIN_LAT - lat) * M_PER_DEG)


def ellipse_r(x, z):
    return math.hypot((x - CENTRE[0]) / RADII[0], (z - CENTRE[1]) / RADII[1])


# ---------- terrain ----------
rows, cols = DEM['rows'], DEM['cols']
H = np.array(DEM['heights_m'], dtype=float).reshape(rows, cols)  # row 0 = south


def blur(a, sigma):
    rad = int(math.ceil(sigma * 2.5))
    k = np.exp(-np.arange(-rad, rad + 1) ** 2 / (2 * sigma * sigma)); k /= k.sum()
    p = np.pad(a, rad, mode='edge')
    p = np.apply_along_axis(lambda r: np.convolve(r, k, mode='valid'), 1, p)
    return np.apply_along_axis(lambda c: np.convolve(c, k, mode='valid'), 0, p)


Hs = blur(H, 0.8)[::-1]  # row 0 = north, as in the campus grid
lat_n = DEM['min_lat'] + (rows - 1) * DEM['dlat']
x0, z0 = to_local(lat_n, DEM['min_lon'])
step_x = DEM['dlon'] * KX * M_PER_DEG
step_z = DEM['dlat'] * M_PER_DEG
terrain = {
    'source': DEM['source'],
    'note': 'Approximate: SRTM (2000), sampled every 75 m and Gaussian-smoothed (sigma 0.8 cells). Heights above the campus base elevation.',
    'baseElevationM': BASE, 'originX': round(x0, 2), 'originZ': round(z0, 2),
    'stepX': round(step_x, 4), 'stepZ': round(step_z, 4), 'cols': cols, 'rows': rows,
    'heights': [round(float(h) - BASE, 1) for h in Hs.ravel()],
}
X1, Z1 = x0 + (cols - 1) * step_x, z0 + (rows - 1) * step_z

# ---------- campus outlines (for clipping) ----------
campus_polys = [np.array(a['polygon']) for a in GEO['campusAreas']]
campus_paths = [Path(p) for p in campus_polys]


def near_campus(pts, buffer):
    """True for points inside a campus outline or within `buffer` m of one."""
    pts = np.asarray(pts, dtype=float)
    out = np.zeros(len(pts), dtype=bool)
    for path, poly in zip(campus_paths, campus_polys):
        out |= path.contains_points(pts)
        out |= dist_to_polyline(pts, np.vstack([poly, poly[:1]])) <= buffer
    return out


def dist_to_polyline(pts, line):
    """Distance from each point to a polyline (vectorised)."""
    pts = np.asarray(pts, dtype=float)
    a, b = line[:-1], line[1:]
    ab = b - a
    L2 = np.maximum((ab ** 2).sum(1), 1e-9)
    ap = pts[:, None, :] - a[None, :, :]
    t = np.clip((ap * ab[None]).sum(2) / L2[None], 0, 1)
    d = ap - t[..., None] * ab[None]
    return np.sqrt((d ** 2).sum(2)).min(1)


# ---------- polygons from ways and multipolygon relations ----------
def ring_of(geom):
    return [to_local(p['lat'], p['lon']) for p in geom if p]


def assemble(members):
    """Join the outer member ways of a multipolygon into closed rings."""
    segs = [ring_of(m['geometry']) for m in members if m.get('role') in ('outer', '') and m.get('geometry')]
    rings = []
    while segs:
        cur = segs.pop(0)
        changed = True
        while changed and math.dist(cur[0], cur[-1]) > 0.5:
            changed = False
            for i, s in enumerate(segs):
                if math.dist(cur[-1], s[0]) < 0.5: cur += s[1:]
                elif math.dist(cur[-1], s[-1]) < 0.5: cur += s[::-1][1:]
                elif math.dist(cur[0], s[-1]) < 0.5: cur = s[:-1] + cur
                elif math.dist(cur[0], s[0]) < 0.5: cur = s[::-1][:-1] + cur
                else: continue
                segs.pop(i); changed = True; break
        if len(cur) >= 4 and math.dist(cur[0], cur[-1]) <= 0.5: rings.append(cur)
    return rings


def polygons(e):
    if e['type'] == 'way':
        g = ring_of(e.get('geometry', []))
        return [g] if len(g) >= 4 and math.dist(g[0], g[-1]) < 0.5 else []
    return assemble(e.get('members', []))


def area(poly):
    return abs(sum(a[0] * b[1] - b[0] * a[1] for a, b in zip(poly, poly[1:] + poly[:1]))) / 2


# ---------- land cover ----------
URBAN = {'residential', 'commercial', 'industrial', 'retail', 'construction', 'brownfield', 'railway', 'education', 'institutional'}
GREEN = {'grass', 'recreation_ground', 'greenfield', 'farmland', 'meadow', 'village_green', 'cemetery', 'allotments', 'orchard'}
WOOD = {'forest'}


def cover_class(t):
    if t.get('natural') == 'water' or t.get('waterway') == 'riverbank' or t.get('landuse') in ('reservoir', 'basin'): return 'w'
    if t.get('natural') in ('wood', 'scrub') or t.get('landuse') in WOOD: return 'f'
    if t.get('natural') == 'grassland' or t.get('landuse') in GREEN or t.get('leisure') in ('park', 'golf_course'): return 'g'
    if t.get('landuse') in URBAN: return 'u'
    return None


cover_polys = []  # (area, class, polygon)
for e in OSM['elements']:
    c = cover_class(e.get('tags', {}))
    if c:
        for poly in polygons(e):
            cover_polys.append((area(poly), c, poly))
ccols = int(math.ceil((X1 - x0) / COVER_STEP_M)) + 1
crows = int(math.ceil((Z1 - z0) / COVER_STEP_M)) + 1
gx, gz = np.meshgrid(x0 + np.arange(ccols) * COVER_STEP_M, z0 + np.arange(crows) * COVER_STEP_M)
cells = np.column_stack([gx.ravel(), gz.ravel()])
cover = np.full(len(cells), '.', dtype='<U1')
for _, c, poly in sorted(cover_polys, key=lambda p: -p[0]):  # big areas first, smaller ones on top
    cover[Path(poly).contains_points(cells)] = c
cover[near_campus(cells, 0)] = 'c'
cover_grid = {
    'note': "Land cover from OSM: '.' unmapped (mostly wooded hills), 'u' built-up land use, 'g' parks and grass, 'f' woods, 'w' water, 'c' campus.",
    'originX': round(x0, 2), 'originZ': round(z0, 2), 'step': COVER_STEP_M, 'cols': ccols, 'rows': crows,
    'rows_': [''.join(cover[r * ccols:(r + 1) * ccols]) for r in range(crows)],
}

# ---------- roads ----------
LANE_M = 3.5
DEFAULT_W = {'motorway': 22, 'trunk': 18, 'primary': 15, 'secondary': 12, 'tertiary': 9, 'unclassified': 7,
             'residential': 6, 'living_street': 5}
campus_roads = [(np.array(r['points'], dtype=float), r['width']) for r in GEO['roads']]


def width_of(t):
    hw = t['highway']
    base = hw.replace('_link', '')
    try:
        lanes = float(t.get('lanes', '').split(';')[0])
    except ValueError:
        lanes = 0
    if lanes: return round(min(30.0, lanes * LANE_M), 1)
    w = DEFAULT_W.get(base, 6)
    if hw.endswith('_link'): w = min(w, 7)
    elif t.get('oneway') == 'yes' and base in ('motorway', 'trunk', 'primary'): w = w * 0.55
    return round(w, 1)


def densify(pts, step):
    out = [pts[0]]
    for a, b in zip(pts, pts[1:]):
        n = max(1, int(math.dist(a, b) // step))
        out += [(a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n) for k in range(1, n + 1)]
    return out


def simplify(pts, tol):
    """Douglas-Peucker."""
    if len(pts) < 3: return pts
    a, b = np.array(pts[0]), np.array(pts[-1])
    ab = b - a; L = np.hypot(*ab)
    P = np.array(pts[1:-1])
    Q = P - a
    d = np.abs(ab[0] * Q[:, 1] - ab[1] * Q[:, 0]) / L if L > 1e-9 else np.hypot(Q[:, 0], Q[:, 1])
    i = int(np.argmax(d))
    if d[i] <= tol: return [pts[0], pts[-1]]
    return simplify(pts[:i + 2], tol)[:-1] + simplify(pts[i + 1:], tol)


def runs(pts, keep):
    out, cur = [], []
    for p, k in zip(pts, keep):
        if k: cur.append(p)
        else:
            if len(cur) >= 2: out.append(cur)
            cur = []
    if len(cur) >= 2: out.append(cur)
    return out


roads, skipped_tunnels = [], 0
for e in OSM['elements']:
    t = e.get('tags', {})
    if e['type'] != 'way' or 'highway' not in t: continue
    if t.get('tunnel') in ('yes', 'building_passage') or t.get('layer', '0').startswith('-'):
        skipped_tunnels += 1; continue
    w = width_of(t)
    pts = densify(ring_of(e['geometry']), 12)
    P = np.array(pts)
    keep = ~near_campus(P, CLIP_BUFFER_M)
    for line, rw in campus_roads:  # already drawn by the campus map (University Drive corridor)
        keep &= dist_to_polyline(P, line) > (rw + w) / 2 + 2
    keep &= np.array([ellipse_r(x, z) <= 1.02 for x, z in pts])
    for run in runs(pts, keep):
        if sum(math.dist(a, b) for a, b in zip(run, run[1:])) < 20: continue
        s = simplify(run, 2.0)
        roads.append({'osmId': f"way/{e['id']}", 'highway': t['highway'], 'name': t.get('name'), 'nameEn': t.get('name:en'),
                      'width': w, 'bridge': t.get('bridge') not in (None, 'no'),
                      'points': [[round(x, 1), round(z, 1)] for x, z in s]})

# ---------- water ----------
campus_area_ids = {a['osmId'] for a in GEO['areas']}
water, rivers = [], []
for e in OSM['elements']:
    t = e.get('tags', {})
    oid = f"{e['type']}/{e['id']}"
    if oid in campus_area_ids: continue
    if t.get('natural') == 'water' or t.get('waterway') == 'riverbank':
        for poly in polygons(e):
            P = np.array(poly)
            if near_campus(P, 0).all(): continue  # a campus pond, already drawn
            if min(ellipse_r(x, z) for x, z in poly) > 1.02: continue
            s = simplify(poly, 2.0)
            if len(s) >= 4 and area(s) > 200:
                water.append({'osmId': oid, 'name': t.get('name'), 'polygon': [[round(x, 1), round(z, 1)] for x, z in s[:-1]]})
    elif e['type'] == 'way' and t.get('waterway') in ('river', 'canal', 'stream') and t.get('tunnel') not in ('yes', 'culvert'):
        w = {'river': 12, 'canal': 8, 'stream': 3}[t['waterway']]
        pts = densify(ring_of(e['geometry']), 12)
        keep = ~near_campus(np.array(pts), 0) & np.array([ellipse_r(x, z) <= 1.02 for x, z in pts])
        for run in runs(pts, keep):
            s = simplify(run, 2.0)
            rivers.append({'osmId': oid, 'waterway': t['waterway'], 'name': t.get('name'), 'width': w,
                           'points': [[round(x, 1), round(z, 1)] for x, z in s]})

data = {
    'meta': {
        'generatedBy': 'tools/build_surroundings.py', 'generatedAt': time.strftime('%Y-%m-%d'),
        'scope': 'Scenery round the campus (owner, Prompt 13, D28): terrain, roads, water and land cover only. Not selectable, searchable or routable; no off-campus buildings.',
        'osmFile': OSM_FILE.name, 'osmTimestamp': OSM.get('osm3s', {}).get('timestamp_osm_base'),
        'attribution': ['Map data © OpenStreetMap contributors (ODbL 1.0)', 'Elevation: SRTM (NASA/USGS, public domain) via OpenTopoData'],
    },
    'frontier': {'centre': [round(CENTRE[0], 1), round(CENTRE[1], 1)], 'radii': list(RADII), 'clear': CLEAR, 'fogged': FOGGED},
    'terrain': terrain, 'cover': cover_grid, 'roads': roads, 'water': water, 'rivers': rivers,
}
OUT.write_text(json.dumps(data, ensure_ascii=False, separators=(',', ':')), encoding='utf-8')
by = {}
for r in roads: by[r['highway']] = by.get(r['highway'], 0) + 1
print(f"terrain {rows}x{cols} ({round(float(Hs.min()))}-{round(float(Hs.max()))} m), cover {crows}x{ccols}, "
      f"roads {len(roads)} pieces {by}, tunnels skipped {skipped_tunnels}, water {len(water)}, rivers {len(rivers)}")
print('size', OUT.stat().st_size // 1024, 'KiB')
