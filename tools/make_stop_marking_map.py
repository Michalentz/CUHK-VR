"""Render a to-scale, north-up campus map for marking shuttle stops with red dots.

Usage:  python tools/make_stop_marking_map.py
Reads data-raw/osm/*.json and writes survey/stop-marking-map.png plus a
.meta.json sidecar holding the exact pixel<->WGS-84 projection, so red dots
can be converted back into coordinates (tools/read_stop_marks.py).
The map deliberately contains no red pixels.
"""
import json, math, pathlib
import numpy as np
from PIL import Image, ImageDraw, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
CAMPUS = json.loads((ROOT / 'data-raw/osm/osm_campus_features_2026-12-04.json').read_text(encoding='utf-8'))['elements']
ROADS = json.loads((ROOT / 'data-raw/osm/osm_roads_surroundings_2026-12-04.json').read_text(encoding='utf-8'))['elements']
OUT = ROOT / 'survey/stop-marking-map.png'

MIN_LAT, MAX_LAT, MIN_LON, MAX_LON = 22.6845, 22.6972, 114.1940, 114.2130
LAT0 = (MIN_LAT + MAX_LAT) / 2
KX = math.cos(math.radians(LAT0))
M_PER_DEG = 111320.0
M_PER_PX = 0.5
W = round((MAX_LON - MIN_LON) * KX * M_PER_DEG / M_PER_PX)
H = round((MAX_LAT - MIN_LAT) * M_PER_DEG / M_PER_PX)

def px(lat, lon):
    return ((lon - MIN_LON) * KX * M_PER_DEG / M_PER_PX, (MAX_LAT - lat) * M_PER_DEG / M_PER_PX)

def geo(x, y):
    return (MAX_LAT - y * M_PER_PX / M_PER_DEG, MIN_LON + x * M_PER_PX / (KX * M_PER_DEG))

FONT = 'C:/Windows/Fonts/msyh.ttc'
f_s, f_m, f_l, f_xl = (ImageFont.truetype(FONT, s) for s in (17, 22, 30, 44))
f_mb = ImageFont.truetype('C:/Windows/Fonts/msyhbd.ttc', 24)

im = Image.new('RGB', (W, H), (250, 250, 246))
dr = ImageDraw.Draw(im)

def pts(e):
    return [px(p['lat'], p['lon']) for p in e.get('geometry', []) if p]

uniq = {(e['type'], e['id']): e for e in CAMPUS}.values()
BOUNDARY_IDS = {533650675, 544063816, 1551687669}
DRIVE = {'大学道', '明德道'}

# 1. faint context roads (off-campus, for orientation only)
for e in ROADS:
    t = e.get('tags', {})
    h = t.get('highway')
    if h in ('primary', 'secondary', 'trunk', 'tertiary', 'motorway_link', 'trunk_link', 'primary_link', 'secondary_link', 'residential', 'service', 'unclassified') and t.get('name') not in DRIVE:
        p = pts(e)
        if len(p) > 1: dr.line(p, fill=(222, 222, 222), width=6 if h in ('primary', 'trunk', 'secondary') else 3)
# 2. campus green areas / pitches
for e in uniq:
    t = e.get('tags', {})
    if e['type'] == 'way' and (t.get('leisure') in ('pitch', 'park', 'garden') or t.get('landuse') == 'grass'):
        p = pts(e)
        if len(p) > 2: dr.polygon(p, fill=(222, 238, 216))
    if e['type'] == 'way' and t.get('natural') == 'water':
        p = pts(e)
        if len(p) > 2: dr.polygon(p, fill=(190, 220, 245))
# 3. campus boundaries (dark green)
for e in uniq:
    if e['type'] == 'way' and e['id'] in BOUNDARY_IDS:
        dr.line(pts(e), fill=(40, 130, 70), width=3)
# 4. footways
for e in uniq:
    if e['type'] == 'way' and e.get('tags', {}).get('highway') in ('footway', 'steps', 'path', 'pedestrian', 'cycleway'):
        p = pts(e)
        if len(p) > 1: dr.line(p, fill=(205, 175, 120), width=2)
# 5. buildings
labels = []
for e in uniq:
    t = e.get('tags', {})
    if 'building' not in t: continue
    rings = [pts(e)] if e['type'] == 'way' else [[px(p['lat'], p['lon']) for p in m.get('geometry', [])] for m in e.get('members', []) if m.get('geometry')]
    for r in rings:
        if len(r) > 2: dr.polygon(r, fill=(214, 218, 236), outline=(90, 96, 140))
    name = t.get('name:en') or t.get('name')
    if name and rings and rings[0]:
        cx = sum(p[0] for p in rings[0]) / len(rings[0]); cy = sum(p[1] for p in rings[0]) / len(rings[0])
        if name == 'Teaching D': name = 'Zhang Ling Bin Bldg (Teaching D part)'
        labels.append((cx, cy, name))
# 6. drivable roads: campus service roads + University Drive / Mingde Drive
for e in uniq:
    t = e.get('tags', {})
    if e['type'] == 'way' and t.get('highway') in ('service', 'unclassified', 'residential', 'tertiary'):
        p = pts(e)
        if len(p) > 1: dr.line(p, fill=(70, 70, 78), width=7)
for e in ROADS:
    t = e.get('tags', {})
    if t.get('name') in DRIVE and t.get('highway') in ('unclassified', 'service', 'residential', 'tertiary'):
        p = pts(e)
        if len(p) > 1: dr.line(p, fill=(70, 70, 78), width=9)
# 7. gates / entrances (dark blue)
for e in uniq:
    t = e.get('tags', {})
    if e['type'] == 'node' and (t.get('barrier') == 'gate' or 'entrance' in t):
        x, y = px(e['lat'], e['lon']); dr.rectangle((x - 5, y - 5, x + 5, y + 5), fill=(30, 60, 170))
# 8. building labels (white halo)
for cx, cy, n in labels:
    tw = dr.textlength(n, font=f_s)
    dr.text((cx - tw / 2, cy - 10), n, font=f_s, fill=(15, 15, 25), stroke_width=3, stroke_fill=(255, 255, 255))
# 9. area labels
def big(lat, lon, text, font=f_xl, color=(40, 110, 60)):
    x, y = px(lat, lon)
    dr.text((x, y), text, font=font, fill=color, stroke_width=4, stroke_fill=(255, 255, 255))
big(22.6967, 114.1952, 'UPPER CAMPUS 上园')
big(22.6878, 114.1946, 'MIDDLE CAMPUS 中园\n(School of Music)')
big(22.6860, 114.2085, 'LOWER CAMPUS 下园')
big(22.6899, 114.1990, 'University Drive 大学道', f_l, (50, 50, 60))
# 10. registration crosses near the corners (exact coordinates printed)
reg = []
for (x, y) in ((70, 70), (W - 70, 70), (70, H - 70), (W - 70, H - 70)):
    lat, lon = geo(x, y)
    dr.line((x - 30, y, x + 30, y), fill=(0, 0, 0), width=3); dr.line((x, y - 30, x, y + 30), fill=(0, 0, 0), width=3)
    tx = x + 38 if x < W / 2 else x - 300
    dr.text((tx, y - 12), f'{lat:.6f} N, {lon:.6f} E', font=f_s, fill=(0, 0, 0))
    reg.append({'x': x, 'y': y, 'lat': round(lat, 7), 'lon': round(lon, 7)})
# 11. scale bar + north arrow
x0, y0 = 120, H - 150
L = 200 / M_PER_PX
dr.rectangle((x0, y0, x0 + L / 2, y0 + 12), fill=(0, 0, 0)); dr.rectangle((x0 + L / 2, y0, x0 + L, y0 + 12), outline=(0, 0, 0), width=2)
dr.text((x0, y0 - 34), '0          100         200 m', font=f_m, fill=(0, 0, 0))
dr.polygon([(x0 + L + 80, y0 - 60), (x0 + L + 62, y0 + 10), (x0 + L + 98, y0 + 10)], fill=(0, 0, 0))
dr.text((x0 + L + 70, y0 + 14), 'N', font=f_l, fill=(0, 0, 0))
# 12. legend / instructions box (empty hillside, top middle)
lx, ly = int(W * 0.375), 40
lw, lh = int(W * 0.285), 780
dr.rectangle((lx, ly, lx + lw, ly + lh), fill=(255, 255, 255), outline=(40, 40, 40), width=3)
lines = [
    (f_l, 'Shuttle stop marking map  ·  校巴站点标记图'),
    (f_m, 'To scale, north up. 比例尺准确，上北下南。'),
    (f_m, ''),
    (f_mb, 'How to mark:'),
    (f_m, '1. Open this PNG in Paint (画图).'),
    (f_m, '2. Pick pure RED (255,0,0). Draw a dot where the bus stops.'),
    (f_m, '3. Write the stop NUMBER next to the dot (any colour but red).'),
    (f_m, '4. Shelters on both sides of the road? Two dots, same number.'),
    (f_m, '5. Don\'t crop or resize. Save as stop-marking-map-marked.png'),
    (f_m, '    in the survey folder.'),
    (f_m, ''),
    (f_mb, 'Stops on the current timetable (effective 1 Sep 2026):'),
    (f_m, ' 1  Staff Residence 教职员宿舍'),
    (f_m, ' 2  College 书院'),
    (f_m, ' 3  School of Music 音乐学院'),
    (f_m, ' 4  Research Complex – University Sports Hall 科研楼·体育馆'),
    (f_m, ' 5  Dao Yuan Building East 道远楼东'),
    (f_m, ' 6  Zhang Ling Bin Building 张灵斌楼'),
    (f_m, ' 7  Teaching Complex 综合教学楼'),
    (f_m, ' 8  Conference Complex 会议楼'),
    (f_m, ' 9  Student Centre / Shaw College 学生中心/逸夫书院'),
    (f_m, '10  University Library 大学图书馆'),
    (f_m, 'Other stop you know? Red dot + write its name.'),
    (f_s, ''),
    (f_s, 'Map data © OpenStreetMap contributors (ODbL). Grey = drivable roads, tan = footpaths, green line = campus boundary.'),
]
yy = ly + 18
for font, text in lines:
    dr.text((lx + 22, yy), text, font=font, fill=(20, 20, 20)); yy += font.size + 10

# Safety check: the map must contain no "red" pixels, or dot detection would be ambiguous.
a = np.asarray(im).astype(int)
red = int(((a[..., 0] > 180) & (a[..., 1] < 90) & (a[..., 2] < 90)).sum())
assert red == 0, f'map contains {red} red-ish pixels'
OUT.parent.mkdir(exist_ok=True)
im.save(OUT, optimize=True)
meta = {'image': OUT.name, 'width': W, 'height': H, 'projection': 'equirectangular, x scaled by cos(lat0)',
        'min_lat': MIN_LAT, 'max_lat': MAX_LAT, 'min_lon': MIN_LON, 'max_lon': MAX_LON, 'lat0': LAT0,
        'metres_per_degree': M_PER_DEG, 'metres_per_pixel': M_PER_PX, 'datum': 'WGS-84 (OpenStreetMap)',
        'registration_crosses': reg,
        'pixel_to_geo': 'lat = max_lat - y*metres_per_pixel/metres_per_degree ; lon = min_lon + x*metres_per_pixel/(cos(lat0)*metres_per_degree)'}
(OUT.with_suffix('.meta.json')).write_text(json.dumps(meta, indent=2), encoding='utf-8')
print('wrote', OUT, W, 'x', H, 'px at', M_PER_PX, 'm/px')
