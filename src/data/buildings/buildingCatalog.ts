import type { BuildingCatalogEntry } from '../../types/buildings';

/**
 * Curated metadata for OSM building footprints, keyed by OSM id.
 *
 * Names follow the official campus map (May 2026 edition) where the building appears on it.
 * `levelsEstimate` / `heightEstimateM` are used only when OpenStreetMap has no height data; they
 * are rough readings of the official illustrated map and are labelled "estimated" in the UI.
 * Footprints not listed here still render, with a generic name and a category default height.
 */
export const BUILDING_CATALOG: Record<string, BuildingCatalogEntry> = {
  // ---------------- Lower Campus: teaching & academic ----------------
  'way/255632897': { id: 'zhi-xin-building', nameEn: 'Zhi Xin Building', nameZh: '知新楼', category: 'teaching', nameSource: 'OFFICIAL_MAP', levelsEstimate: 5, landmark: true },
  'way/330000546': { id: 'le-tian-building', nameEn: 'Le Tian Building', nameZh: '乐天楼', category: 'teaching', nameSource: 'OFFICIAL_MAP' },
  'way/330000547': { id: 'zhi-ren-building', nameEn: 'Zhi Ren Building', nameZh: '志仁楼', category: 'teaching', nameSource: 'OFFICIAL_MAP' },
  'way/330000548': { id: 'cheng-dao-building', nameEn: 'Cheng Dao Building', nameZh: '诚道楼', category: 'teaching', nameSource: 'OFFICIAL_MAP' },
  'way/330000555': { id: 'dao-yuan-building', nameEn: 'Dao Yuan Building', nameZh: '道远楼', category: 'teaching', nameSource: 'OFFICIAL_MAP', levelsEstimate: 5, landmark: true },
  'way/330000559': { id: 'research-complex', nameEn: 'Research Complex', nameZh: '科研楼', category: 'research', nameSource: 'OFFICIAL_MAP', landmark: true },
  'way/544062480': { id: 'h-l-tu-building', nameEn: 'H.L. Tu Building', nameZh: '涂辉龙楼', category: 'research', nameSource: 'OFFICIAL_MAP' },
  'way/544062481': { id: 'lee-yin-yee-building', nameEn: 'Lee Yin Yee Building', nameZh: '李贤义楼', category: 'teaching', nameSource: 'OFFICIAL_MAP' },
  'way/544063808': { id: 'teaching-b', nameEn: 'Teaching B', nameZh: '教学楼B', category: 'teaching', nameSource: 'OFFICIAL_MAP', aliases: ['TB'] },
  'way/544063809': { id: 'teaching-c', nameEn: 'Teaching C', nameZh: '教学楼C', category: 'teaching', nameSource: 'OFFICIAL_MAP', aliases: ['TC'] },
  'way/544063810': {
    id: 'zhang-ling-bin-building', nameEn: 'Zhang Ling Bin Building', nameZh: '张灵斌楼', category: 'teaching', nameSource: 'OFFICIAL_MAP',
    aliases: ['Teaching D', '教学楼D', 'TD'], landmark: true,
    note: 'Includes the wing known as Teaching D (the part nearest Teaching C). Confirmed by the project owner; OpenStreetMap still tags it "Teaching D".', noteZh: '包括被称为“教学楼D”的部分（最靠近教学楼C的一侧）。已由项目作者确认；OpenStreetMap 仍标注为“Teaching D”。',
  },
  'way/1551981936': {
    id: 'teaching-a', nameEn: 'Teaching A', nameZh: '教学楼A', category: 'teaching', nameSource: 'IDENTIFIED_BY_POSITION', levelsEstimate: 5, aliases: ['TA'],
    note: 'Unnamed in OpenStreetMap; matched to "Teaching A" on the official map by its position south-east of the Main Square.', noteZh: 'OpenStreetMap 中未命名；按其位于大学主广场东南侧的位置，与官方地图上的“教学楼A”匹配。',
  },
  'way/1162754688': {
    id: 'teaching-complex', nameEn: 'Teaching Complex', nameZh: '综合教学楼', category: 'teaching', nameSource: 'OFFICIAL_MAP', levelsEstimate: 6,
    aliases: ['Tx', 'Teaching Complex A', 'Teaching Complex B', 'Teaching Complex C', 'Teaching Complex D', 'TxA', 'TxB', 'TxC', 'TxD'], landmark: true,
    note: 'One OpenStreetMap footprint covers Teaching Complex blocks A–D (Tx A–D).', noteZh: 'OpenStreetMap 用一个轮廓表示综合教学楼 A–D 座（Tx A–D）。',
  },
  'way/544063811': { id: 'university-library', nameEn: 'University Library', nameZh: '大学图书馆', category: 'library', nameSource: 'OFFICIAL_MAP', landmark: true },
  'way/556004687': { id: 'student-centre', nameEn: 'Student Centre', nameZh: '学生中心', category: 'service', nameSource: 'OFFICIAL_MAP', aliases: ['SC'], landmark: true },
  'way/556004689': { id: 'administration-building', nameEn: 'Administration Building', nameZh: '行政楼', category: 'admin', nameSource: 'OFFICIAL_MAP', levelsEstimate: 5, landmark: true },
  'way/556004691': {
    id: 'run-run-shaw-icc', nameEn: 'Run Run Shaw International Conference Centre', nameZh: '逸夫国际会议中心', category: 'admin', nameSource: 'OFFICIAL_MAP',
    levelsEstimate: 5, aliases: ['ICC', 'Conference Centre'], landmark: true,
  },
  'way/1162754685': {
    id: 'liwen-hall', nameEn: 'Liwen Hall', nameZh: '礼文堂', category: 'admin', nameSource: 'OFFICIAL_MAP',
    note: 'The footprint may also include part of Conference Complex I (会议楼I), which the official map draws next to Liwen Hall.', noteZh: '该轮廓可能还包括官方地图上紧邻礼文堂的会议楼I的一部分。',
  },
  'way/1162754689': { id: 'bell-tower', nameEn: 'Bell Tower', nameZh: '钟楼', category: 'other', nameSource: 'OFFICIAL_MAP', landmark: true },
  'way/675768774': { id: 'qi-xian-building', nameEn: 'Qi Xian Building', nameZh: '齐贤楼', category: 'residence', nameSource: 'OSM_NAME', levelsEstimate: 6 },

  // ---------------- Lower Campus: sports ----------------
  'way/544022521': { id: 'university-sports-hall', nameEn: 'University Sports Hall', nameZh: '大学体育馆', category: 'sports', nameSource: 'OFFICIAL_MAP', heightEstimateM: 18, landmark: true },
  'way/1280428955': { id: 'sports-complex', nameEn: 'Sports Complex', nameZh: '综合运动馆', category: 'sports', nameSource: 'OFFICIAL_MAP', heightEstimateM: 16 },

  // ---------------- Lower Campus: Shaw College ----------------
  'way/675768172': { id: 'shaw-college-a', nameEn: 'Shaw College Block A', nameZh: '逸夫书院A栋', category: 'college', nameSource: 'OSM_NAME', landmark: true },
  'way/675768171': { id: 'shaw-college-b', nameEn: 'Shaw College Block B', nameZh: '逸夫书院B栋', category: 'college', nameSource: 'OSM_NAME' },
  'way/675768170': { id: 'shaw-college-c', nameEn: 'Shaw College Block C', nameZh: '逸夫书院C栋', category: 'college', nameSource: 'OSM_NAME' },
  'way/544062479': { id: 'shaw-college-d', nameEn: 'Shaw College Block D', nameZh: '逸夫书院D栋', category: 'college', nameSource: 'OSM_NAME' },
  'way/675768168': { id: 'shaw-college-e', nameEn: 'Shaw College Block E', nameZh: '逸夫书院E栋', category: 'college', nameSource: 'OSM_NAME' },
  'way/675768169': { id: 'shaw-college-f', nameEn: 'Shaw College Block F', nameZh: '逸夫书院F栋', category: 'college', nameSource: 'OSM_NAME' },

  // ---------------- Upper Campus: colleges ----------------
  'way/544063815': { id: 'diligentia-college-a', nameEn: 'Diligentia College Block A', nameZh: '学勤书院A座', category: 'college', nameSource: 'OSM_NAME', levelsEstimate: 10, landmark: true },
  'way/544131073': { id: 'diligentia-college-b', nameEn: 'Diligentia College Block B', nameZh: '学勤书院B座', category: 'college', nameSource: 'OSM_NAME', levelsEstimate: 10 },
  'way/544131074': { id: 'diligentia-college-c', nameEn: 'Diligentia College Block C', nameZh: '学勤书院C座', category: 'college', nameSource: 'OSM_NAME' },
  'way/544131075': { id: 'muse-college-a', nameEn: 'Muse College Block A', nameZh: '思廷书院A座', category: 'college', nameSource: 'OSM_NAME', levelsEstimate: 14, landmark: true },
  'way/544131076': { id: 'muse-college-b', nameEn: 'Muse College Block B', nameZh: '思廷书院B座', category: 'college', nameSource: 'OSM_NAME', levelsEstimate: 14 },
  'way/544131077': { id: 'muse-college-c', nameEn: 'Muse College Block C', nameZh: '思廷书院C座', category: 'college', nameSource: 'OSM_NAME', levelsEstimate: 12 },
  'way/544131084': { id: 'harmonia-college-a', nameEn: 'Harmonia College Block A', nameZh: '祥波书院A座', category: 'college', nameSource: 'OSM_NAME', levelsEstimate: 15, landmark: true },
  'way/671517724': { id: 'harmonia-college-b', nameEn: 'Harmonia College Block B', nameZh: '祥波书院B座', category: 'college', nameSource: 'OSM_NAME', levelsEstimate: 15 },
  'way/671517725': { id: 'harmonia-college-c', nameEn: 'Harmonia College Block C', nameZh: '祥波书院C座', category: 'college', nameSource: 'OSM_NAME', levelsEstimate: 15 },
  'way/671517726': { id: 'harmonia-college-d', nameEn: 'Harmonia College Block D', nameZh: '祥波书院D座', category: 'college', nameSource: 'OSM_NAME', levelsEstimate: 15 },
  'way/1280428956': { id: 'ling-college', nameEn: 'Ling College', nameZh: '道扬书院', category: 'college', nameSource: 'OFFICIAL_MAP', levelsEstimate: 18, landmark: true },
  'way/1280431227': { id: 'minerva-college', nameEn: 'Minerva College', nameZh: '厚含书院', category: 'college', nameSource: 'OFFICIAL_MAP', levelsEstimate: 16, landmark: true },
  'way/1280431228': {
    id: 'duan-family-college', nameEn: 'Duan Family College', nameZh: '永平书院', category: 'college', nameSource: 'IDENTIFIED_BY_POSITION', levelsEstimate: 16,
    aliases: ['Seventh College', '第七书院'], landmark: true,
    note: 'OpenStreetMap labels this footprint "Seventh College (第七书院)"; the official May 2026 map labels the same position "Duan Family College (永平书院)". Treated as the same college; not yet confirmed by the owner.', noteZh: 'OpenStreetMap 将此轮廓标注为“第七书院”；官方 2026 年 5 月版地图在同一位置标注“永平书院”。视为同一书院，尚未经项目作者确认。',
  },
  'way/544131078': { id: 'amenity-centre', nameEn: 'Amenity Centre', nameZh: '服务中心', category: 'service', nameSource: 'OFFICIAL_MAP', levelsEstimate: 4, landmark: true },
  'way/1280431244': { id: 'sf-express', nameEn: 'SF Express', nameZh: '顺丰速运', category: 'service', nameSource: 'OSM_NAME', levelsEstimate: 2 },
  'way/1280431231': { id: 'affiliated-kindergarten', nameEn: 'CUHK-Shenzhen Affiliated Kindergarten', nameZh: '香港中文大学（深圳）附属幼儿园', category: 'other', nameSource: 'OSM_NAME', levelsEstimate: 3 },
  'way/654203145': { id: 'ming-yuan', nameEn: 'Ming Yuan', nameZh: '明园', category: 'residence', nameSource: 'OSM_NAME', levelsEstimate: 6, note: 'Name from OpenStreetMap only; not labelled on the official map.', noteZh: '名称仅来自 OpenStreetMap，官方地图未标注。' },

  // ---------------- Upper Campus: staff residences ----------------
  'way/654203144': { id: 'staff-residence-1', nameEn: 'Staff Residence 1', nameZh: '教职员宿舍1', category: 'residence', nameSource: 'OFFICIAL_MAP', levelsEstimate: 28, landmark: true },
  'way/654203143': { id: 'staff-residence-2', nameEn: 'Staff Residence 2', nameZh: '教职员宿舍2', category: 'residence', nameSource: 'OFFICIAL_MAP', levelsEstimate: 28 },
  'way/654203142': { id: 'staff-residence-3', nameEn: 'Staff Residence 3', nameZh: '教职员宿舍3', category: 'residence', nameSource: 'OFFICIAL_MAP', levelsEstimate: 28 },
  'way/654203141': { id: 'staff-residence-4', nameEn: 'Staff Residence 4', nameZh: '教职员宿舍4', category: 'residence', nameSource: 'OFFICIAL_MAP', levelsEstimate: 28 },
  'way/1280431226': { id: 'staff-residence-5', nameEn: 'Staff Residence 5', nameZh: '教职员宿舍5', category: 'residence', nameSource: 'OFFICIAL_MAP', levelsEstimate: 24 },

  // ---------------- Middle Campus ----------------
  'way/1551647496': {
    id: 'school-of-music', nameEn: 'School of Music', nameZh: '音乐学院', category: 'music', nameSource: 'IDENTIFIED_BY_POSITION', heightEstimateM: 24,
    aliases: ['MUS'], landmark: true,
    note: 'Unnamed in OpenStreetMap; matched to the School of Music on the official map by its distinctive rounded outline and position.', noteZh: 'OpenStreetMap 中未命名；按其独特的圆润外形与位置，与官方地图上的音乐学院匹配。',
  },
  'way/1551647497': { id: 'music-library', nameEn: 'School of Music Library', nameZh: '音乐学院图书馆', category: 'library', nameSource: 'OSM_NAME', levelsEstimate: 4, aliases: ['MUS Library', '图书馆'] },
  'way/1551687665': { id: 'eighth-college', nameEn: 'Eighth College', nameZh: '第八书院', category: 'college', nameSource: 'OFFICIAL_MAP', levelsEstimate: 12, aliases: ['The Eighth College', '第八学院'], landmark: true },
  'way/1551647489': { id: 'music-canopy', nameEn: 'Covered area (Middle Campus)', category: 'music', nameSource: 'UNNAMED', heightEstimateM: 7 },
};
