"""Drivable road graph built from the raw OSM extracts (unclipped, with OSM node ids).

Used by tools/build_routes.py. Same local coordinate system as tools/build_geography.py:
x = metres east, z = metres SOUTH of (22.6905 N, 114.2035 E).
"""
import heapq, json, math, pathlib

from osm_corrections import apply as apply_corrections

ROOT = pathlib.Path(__file__).resolve().parent.parent
RAW_FILES = ['data-raw/osm/osm_campus_features_2026-12-04.json', 'data-raw/osm/osm_roads_surroundings_2026-12-04.json']
ORIGIN_LAT, ORIGIN_LON = 22.6905, 114.2035
M_PER_DEG = 111320.0
KX = math.cos(math.radians(ORIGIN_LAT))

# Campus roads and University Drive are tagged with these. Public trunk/primary roads are left
# out so that routing can never leave the campus except along University Drive.
DRIVABLE = {'service', 'unclassified', 'residential', 'tertiary', 'secondary'}
ROAD_WIDTH = {'tertiary': 9.0, 'unclassified': 8.0, 'residential': 6.5, 'service': 6.0, 'secondary': 12.0}


def to_local(lat, lon):
    return ((lon - ORIGIN_LON) * KX * M_PER_DEG, (ORIGIN_LAT - lat) * M_PER_DEG)


def to_latlon(x, z):
    return (ORIGIN_LAT - z / M_PER_DEG, ORIGIN_LON + x / (KX * M_PER_DEG))


class RoadGraph:
    def __init__(self):
        self.pos = {}      # node id -> (x, z)
        self.adj = {}      # node id -> list of (node id, length m, way id)
        self.ways = {}     # way id -> {'tags', 'nodes'}
        seen = set()
        for f in RAW_FILES:
            for e in apply_corrections(json.loads((ROOT / f).read_text(encoding='utf-8'))['elements']):
                if e['type'] != 'way' or e['id'] in seen:
                    continue
                t = e.get('tags', {})
                if t.get('highway') not in DRIVABLE or t.get('access') in ('no', 'private') or t.get('service') == 'parking_aisle':
                    continue
                seen.add(e['id'])
                nodes = e['nodes']
                for nid, g in zip(nodes, e['geometry']):
                    self.pos[nid] = to_local(g['lat'], g['lon'])
                self.ways[e['id']] = {'tags': t, 'nodes': nodes}
                oneway = t.get('oneway') == 'yes' or t.get('junction') in ('roundabout', 'circular')
                for a, b in zip(nodes, nodes[1:]):
                    d = math.dist(self.pos[a], self.pos[b])
                    self.adj.setdefault(a, []).append((b, d, e['id']))
                    self.adj.setdefault(b, [])
                    if not oneway:
                        self.adj[b].append((a, d, e['id']))

    def nearest_node(self, x, z, way=None):
        """Nearest graph node to a point, optionally restricted to one OSM way."""
        cands = self.ways[way]['nodes'] if way else self.adj.keys()
        return min(cands, key=lambda n: math.dist(self.pos[n], (x, z)))

    def shortest_path(self, a, b):
        """Dijkstra respecting one-way streets. Returns the node list from a to b."""
        dist, prev, pq = {a: 0.0}, {}, [(0.0, a)]
        while pq:
            d, n = heapq.heappop(pq)
            if n == b:
                break
            if d > dist[n]:
                continue
            for m, w, _ in self.adj[n]:
                nd = d + w
                if nd < dist.get(m, math.inf):
                    dist[m], prev[m] = nd, n
                    heapq.heappush(pq, (nd, m))
        if b not in dist:
            raise ValueError(f'no drivable path from node {a} to node {b}')
        path = [b]
        while path[-1] != a:
            path.append(prev[path[-1]])
        return path[::-1]

    def route(self, vias):
        """Concatenated shortest paths through a list of node ids."""
        nodes = [vias[0]]
        for a, b in zip(vias, vias[1:]):
            nodes += self.shortest_path(a, b)[1:]
        return nodes

    def way_of_edge(self, a, b):
        return next(w for m, _, w in self.adj[a] if m == b)

    def width_of_edge(self, a, b):
        return ROAD_WIDTH[self.ways[self.way_of_edge(a, b)]['tags']['highway']]
