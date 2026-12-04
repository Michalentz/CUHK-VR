import { describe, expect, it } from 'vitest';
import { BUILDING_CATALOG } from '../data/buildings/buildingCatalog';
import { geography } from '../data/geography';
import { buildCampusBuildings, searchBuildings } from './campusBuildings';

const buildings = buildCampusBuildings(geography.buildings, geography.campusAreas);

describe('campus buildings', () => {
  it('gives every building a unique id, a positive height and a campus area', () => {
    const ids = new Set(buildings.map((b) => b.id));
    expect(ids.size).toBe(buildings.length);
    for (const b of buildings) {
      expect(b.heightM, b.id).toBeGreaterThan(0);
      expect(b.campusArea, b.id).not.toBeNull();
    }
  });

  it('only has catalogue entries for footprints that exist (no stale ids)', () => {
    const osmIds = new Set(geography.buildings.map((b) => b.osmId));
    for (const id of Object.keys(BUILDING_CATALOG)) expect(osmIds.has(id), id).toBe(true);
  });

  it('names OSM "Teaching D" as Zhang Ling Bin Building, keeping Teaching D as an alias', () => {
    const zlb = buildings.find((b) => b.osmId === 'way/544063810')!;
    expect(zlb.nameEn).toBe('Zhang Ling Bin Building');
    expect(zlb.nameZh).toBe('张灵斌楼');
    expect(zlb.aliases).toContain('Teaching D');
    expect(searchBuildings(buildings, 'teaching d')[0].id).toBe('zhang-ling-bin-building');
    expect(searchBuildings(buildings, 'TD')[0].id).toBe('zhang-ling-bin-building');
  });

  it('finds buildings by Chinese name', () => {
    expect(searchBuildings(buildings, '大学图书馆')[0].id).toBe('university-library');
    expect(searchBuildings(buildings, '音乐学院').map((b) => b.id)).toContain('school-of-music');
  });

  it('labels every height that is not from OpenStreetMap as an estimate', () => {
    for (const b of buildings) {
      const tags = geography.buildings.find((r) => r.osmId === b.osmId)!.osmTags;
      if (!tags.height && !tags['building:levels']) expect(['ESTIMATED_FROM_OFFICIAL_MAP', 'CATEGORY_DEFAULT']).toContain(b.heightSource);
    }
  });

  it('gives every note a Chinese translation on the same building', () => {
    for (const [osmId, e] of Object.entries(BUILDING_CATALOG)) expect(!!e.note, osmId).toBe(!!e.noteZh);
  });

  it('marks position-matched names so the UI can flag them', () => {
    for (const id of ['teaching-a', 'school-of-music'])
      expect(buildings.find((b) => b.id === id)?.nameSource).toBe('IDENTIFIED_BY_POSITION');
  });

  it('shows the Seventh College footprint as Duan Family College (owner-confirmed), searchable by either name', () => {
    expect(searchBuildings(buildings, '第七书院')[0].id).toBe('duan-family-college');
    expect(searchBuildings(buildings, 'Seventh College')[0].id).toBe('duan-family-college');
    expect(buildings.find((b) => b.id === 'duan-family-college')?.nameZh).toBe('永平书院');
  });
});
