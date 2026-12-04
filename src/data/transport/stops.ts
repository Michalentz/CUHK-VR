import type { Stop, StopId, StopRecord } from '../../types/transport';

/**
 * The ten stops of the current official timetable (S4, effective 2026-09-01), names exactly as
 * printed. Positions are not here: each stop is a pair of platforms derived from the owner's
 * route map (see routeNetwork.generated.json and docs/TRANSPORT_DATA_VERIFICATION.md §4.1).
 */
export const STOPS: Record<StopId, Stop> = {
  'staff-residence': {
    id: 'staff-residence', nameEn: 'Staff Residence', nameZh: '教职员宿舍',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    nearBuildings: ['duan-family-college', 'staff-residence-3', 'staff-residence-2', 'minerva-college'], aliases: [],
    noteEn: 'Departure stop of Lines 1, 1-Support and 2; terminal of the late Line 1 service.',
    noteZh: '1号线、1号支援线、2号线始发站；1号线夜间单程终点站。',
  },
  college: {
    id: 'college', nameEn: 'College', nameZh: '书院',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    nearBuildings: ['muse-college-b', 'diligentia-college-a', 'muse-college-c'], aliases: [],
    noteEn: 'Placed between Muse and Diligentia Colleges from the owner\'s route map. Older sources also mention a "College Bus Station" and a lower-level stop near Minerva College; those are not merged (U-G2).',
    noteZh: '根据项目作者的线路图，位于思廷书院与学勤书院之间。旧资料提到的“书院巴士站”及厚含书院附近的地下站点未予合并。',
  },
  'school-of-music': {
    id: 'school-of-music', nameEn: 'School of Music', nameZh: '音乐学院',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'S2', 'OWNER'],
    nearBuildings: ['eighth-college', 'school-of-music', 'music-library'], aliases: [],
    noteEn: 'On University Drive at the North Gate of MUS & The Eighth College, the entrance the School of Music and the Eighth College share. In each direction the stop is just before the gate road.',
    noteZh: '位于大学道上音乐学院与第八书院共用的北门旁。两个方向的车站都设在入口道路之前。',
  },
  'research-sports-hall': {
    id: 'research-sports-hall', nameEn: 'Research Complex - University Sports Hall', nameZh: '科研楼·体育馆',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    nearBuildings: ['research-complex', 'university-sports-hall', 'bell-tower'], aliases: ['Sports Hall', '体育馆', 'Research Complex', '科研楼'],
  },
  'dao-yuan-east': {
    id: 'dao-yuan-east', nameEn: 'Dao Yuan Building East', nameZh: '道远楼东',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    nearBuildings: ['dao-yuan-building', 'h-l-tu-building', 'zhi-xin-building'], aliases: [],
  },
  'zhang-ling-bin': {
    id: 'zhang-ling-bin', nameEn: 'Zhang Ling Bin Building', nameZh: '张灵斌楼',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE', 'OWNER_CONFIRMED'], sources: ['S4', 'S4a', 'OWNER'],
    nearBuildings: ['zhang-ling-bin-building', 'teaching-c', 'lee-yin-yee-building'], aliases: ['Teaching D', '教学楼D', 'TD'],
    noteEn: 'Formerly the "Teaching D" stop: Teaching D is the part of the Zhang Ling Bin Building nearest Teaching C (owner).',
    noteZh: '原“教学楼D”站：教学楼D即张灵斌楼靠近教学楼C的部分（项目作者确认）。',
  },
  'teaching-complex': {
    id: 'teaching-complex', nameEn: 'Teaching Complex', nameZh: '综合教学楼',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    nearBuildings: ['teaching-complex', 'teaching-a'], aliases: ['Tx', 'TXA'],
  },
  'conference-complex': {
    id: 'conference-complex', nameEn: 'Conference Complex', nameZh: '会议楼',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    nearBuildings: ['run-run-shaw-icc', 'liwen-hall', 'administration-building'], aliases: ['Cx'],
    noteEn: 'Returning stop of Lines 1 and 1-Support; departure stop of the late Line 1 service.',
    noteZh: '1号线、1号支援线返程站；1号线夜间单程始发站。',
  },
  'student-centre-shaw': {
    id: 'student-centre-shaw', nameEn: 'Student Centre/Shaw College', nameZh: '学生中心/逸夫书院',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE', 'CONFLICTING_INFORMATION'], sources: ['S4', 'OWNER'],
    nearBuildings: ['student-centre', 'shaw-college-a', 'shaw-college-b'], aliases: ['Student Centre', '学生中心', 'Shaw College', '逸夫书院'],
    noteEn: 'The timetable says "Return Only". The owner reports that Line 2 stops at the Student Centre going down and at Shaw College going up; the simulation follows the owner (conflict C12).',
    noteZh: '时刻表注明“仅返程”。项目作者反映：2号线下行在学生中心停靠，上行在逸夫书院停靠；模拟以项目作者所述为准（冲突 C12）。',
  },
  'university-library': {
    id: 'university-library', nameEn: 'University Library', nameZh: '大学图书馆',
    status: ['VERIFIED_IN_PRIMARY_TIMETABLE'], sources: ['S4', 'OWNER'],
    nearBuildings: ['university-library', 'student-centre'], aliases: ['Library', '图书馆'],
    noteEn: 'Returning stop of Line 2: the bus turns round here (owner).',
    noteZh: '2号线返程站：巴士在此掉头（项目作者确认）。',
  },
};

export const STOP_IDS = Object.keys(STOPS) as StopId[];

/** Names from superseded or unreachable sources (TRANSPORT_DATA_VERIFICATION.md §4.2). Never merged into STOPS. */
export const STOP_RECORDS: StopRecord[] = [
  { id: 'teaching-d', nameEn: 'Teaching D', nameZh: '教学楼D', status: ['SUPERSEDED'], sources: ['S4a', 'S5', 'S6'], possiblySameAs: 'zhang-ling-bin', noteEn: 'Same place as Zhang Ling Bin Building (owner-confirmed).', noteZh: '与张灵斌楼为同一地点（项目作者确认）。' },
  { id: 'college-south', nameEn: 'College South', status: ['SUPERSEDED'], sources: ['S4a'], noteEn: 'Line 4 stop in the 2025 timetable; location unknown.', noteZh: '2025年时刻表4号线站点，位置不详。' },
  { id: 'staff-residence-2', nameEn: 'Staff Residence 2', status: ['SOURCE_UNREACHABLE'], sources: ['S5'], possiblySameAs: 'staff-residence', noteEn: 'Known only from the brief (unreachable source). Not merged.', noteZh: '仅见于项目说明（来源无法访问），未合并。' },
  { id: 'college-bus-station', nameEn: 'College Bus Station', status: ['SOURCE_UNREACHABLE'], sources: ['S5'], possiblySameAs: 'college', noteEn: 'Known only from the brief. Possibly "College"; not merged.', noteZh: '仅见于项目说明，可能即“书院”站，未合并。' },
  { id: 'college-temporary-station', nameEn: 'College Temporary Station', status: ['SOURCE_UNREACHABLE'], sources: ['S5'], noteEn: 'Known only from the brief; location unknown.', noteZh: '仅见于项目说明，位置不详。' },
  { id: 'sports-hall', nameEn: 'Sports Hall', status: ['SOURCE_UNREACHABLE'], sources: ['S5'], possiblySameAs: 'research-sports-hall', noteEn: 'Known only from the brief. Possibly "Research Complex - University Sports Hall"; not merged.', noteZh: '仅见于项目说明，可能即“科研楼·体育馆”站，未合并。' },
  { id: 'university-main-square', nameEn: 'University Main Square', status: ['SOURCE_UNREACHABLE'], sources: ['S5'], noteEn: 'Known only from the brief; probably the plaza by the Administration Building, not a current stop.', noteZh: '仅见于项目说明，可能指行政楼前广场，非现行站点。' },
  { id: 'teaching-b', nameEn: 'Teaching B', status: ['SOURCE_UNREACHABLE'], sources: ['S5'], noteEn: 'Line 1A stop known only from the brief.', noteZh: '仅见于项目说明的1A线站点。' },
];
