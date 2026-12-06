# OpenStreetMap extracts

Data © OpenStreetMap contributors, available under the Open Database Licence (ODbL) 1.0: https://www.openstreetmap.org/copyright

| File | Contents |
|---|---|
| `osm_campus_features_2026-12-04.json` | Everything inside the CUHK-Shenzhen outlines: relation 10129044 (Upper + Lower campus) and way 1551687669 (Middle Campus / School of Music). Includes buildings, roads, footways, gates, land use. Query: `query_campus_features.overpassql` |
| `osm_roads_surroundings_2026-12-04.json` | Roads, water and land use in the bounding box 22.6840–22.6975 N, 114.1935–114.2130 E. Used only to find the University Drive (大学道) corridor between the campus areas; off-campus features are not rendered. Query: `query_roads_surroundings.overpassql` |
| `owner_corrections.json` | Not from OSM: corrections the project owner reported from the campus itself (for example a road that does not exist), each with its source. Both OSM files stay as downloaded; `tools/osm_corrections.py` applies the corrections in `tools/build_geography.py`, `tools/road_graph.py` and `tools/build_walk_network.py`. |

Both files were retrieved from the Overpass API on 2026-12-04 (OSM database timestamp 2026-12-04T09:04Z).
