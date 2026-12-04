import { useAppStore, type Language } from '../state/useAppStore';
import type { BuildingCategory, HeightSource, NameSource } from '../types/buildings';
import type { CampusAreaId } from '../types/geography';

const en = {
  appName: 'CUHK-SZ Wayfinder',
  tagline: 'Explore. Navigate. Discover.',
  buildings: 'Buildings',
  about: 'About',
  searchBuildings: 'Search buildings, e.g. Library, 图书馆, TD',
  noResults: 'No building matches',
  allCampus: 'Whole campus',
  allCampusShort: 'All',
  northUp: 'Turn map to north-up',
  north: 'N',
  resetView: 'Reset view',
  close: 'Close',
  showPanel: 'Show panel',
  hidePanel: 'Hide panel',
  height: 'Height',
  storeys: 'storeys',
  approx: 'approx.',
  alsoKnownAs: 'Also known as',
  dataSources: 'Data sources',
  footprintFromOsm: 'Footprint: OpenStreetMap',
  flyHere: 'Fly here',
  prototypeNotice: 'Independent student prototype. Not an official university application.',
  attribution: 'Map data © OpenStreetMap contributors · Elevation: SRTM (NASA/USGS) · Approximate 3D models',
  dragHint: 'Drag to pan · Right-drag or two fingers to rotate · Scroll or pinch to zoom',
  loading: 'Building the campus…',
  aboutBody:
    'CUHK-SZ Wayfinder is an interactive, semi-cartoon 3D model of The Chinese University of Hong Kong, Shenzhen, built for the 2026 AI Vibe Coding Competition. Buildings are stylised approximations on OpenStreetMap footprints; heights and terrain are approximate.',
  competition: '2026 AI Vibe Coding Competition · Presented by the Division of Intercultural Communication, School of Humanities and Social Science, The Chinese University of Hong Kong, Shenzhen',
};

type Strings = typeof en;

const zh: Strings = {
  appName: 'CUHK-SZ Wayfinder 校园导航',
  tagline: '探索 · 导航 · 发现',
  buildings: '建筑',
  about: '关于',
  searchBuildings: '搜索建筑，例如 图书馆、Library、TD',
  noResults: '没有匹配的建筑',
  allCampus: '全校园',
  allCampusShort: '全校',
  northUp: '地图转为正北朝上',
  north: '北',
  resetView: '重置视角',
  close: '关闭',
  showPanel: '显示面板',
  hidePanel: '隐藏面板',
  height: '高度',
  storeys: '层',
  approx: '约',
  alsoKnownAs: '别称',
  dataSources: '数据来源',
  footprintFromOsm: '建筑轮廓：OpenStreetMap',
  flyHere: '前往',
  prototypeNotice: '独立学生原型作品，非大学官方应用。',
  attribution: '地图数据 © OpenStreetMap 贡献者 · 高程：SRTM（NASA/USGS）· 3D 模型为近似示意',
  dragHint: '拖动平移 · 右键拖动或双指旋转 · 滚轮或双指缩放',
  loading: '正在构建校园…',
  aboutBody:
    'CUHK-SZ Wayfinder 是香港中文大学（深圳）的交互式半卡通 3D 校园模型，为 2026 AI Vibe Coding 大赛制作。建筑为基于 OpenStreetMap 轮廓的风格化近似模型，高度与地形均为近似值。',
  competition: '2026 AI Vibe Coding 大赛 · 主办单位｜香港中文大学（深圳）人文社科学院跨文化交流学科部',
};

export const STRINGS: Record<Language, Strings> = { en, zh };

export function useT(): Strings {
  return STRINGS[useAppStore((s) => s.language)];
}

export const CATEGORY_LABEL: Record<BuildingCategory, { en: string; zh: string }> = {
  teaching: { en: 'Teaching & academic', zh: '教学楼' },
  college: { en: 'College', zh: '书院' },
  residence: { en: 'Residence', zh: '宿舍' },
  library: { en: 'Library', zh: '图书馆' },
  admin: { en: 'Administration & conference', zh: '行政与会议' },
  sports: { en: 'Sports', zh: '体育' },
  research: { en: 'Research', zh: '科研' },
  music: { en: 'Music', zh: '音乐' },
  service: { en: 'Services', zh: '服务' },
  other: { en: 'Other', zh: '其他' },
};

export const AREA_LABEL: Record<CampusAreaId, { en: string; zh: string }> = {
  upper: { en: 'Upper Campus', zh: '上园' },
  middle: { en: 'Middle Campus', zh: '中园' },
  lower: { en: 'Lower Campus', zh: '下园' },
};

/** Short forms for narrow screens. */
export const AREA_SHORT: Record<CampusAreaId, { en: string; zh: string }> = {
  upper: { en: 'Upper', zh: '上园' },
  middle: { en: 'Middle', zh: '中园' },
  lower: { en: 'Lower', zh: '下园' },
};

export const NAME_SOURCE_LABEL: Record<NameSource, { en: string; zh: string }> = {
  OFFICIAL_MAP: { en: 'Name: official campus map (May 2026)', zh: '名称：官方校园地图（2026年5月版）' },
  OSM_NAME: { en: 'Name: OpenStreetMap', zh: '名称：OpenStreetMap' },
  IDENTIFIED_BY_POSITION: { en: 'Name: matched to the official map by position', zh: '名称：按位置与官方地图匹配' },
  UNNAMED: { en: 'Name: not available', zh: '名称：暂无' },
};

export const HEIGHT_SOURCE_LABEL: Record<HeightSource, { en: string; zh: string }> = {
  OSM_HEIGHT: { en: 'Height: OpenStreetMap', zh: '高度：OpenStreetMap' },
  OSM_LEVELS: { en: 'Height: from OpenStreetMap storey count', zh: '高度：按 OpenStreetMap 楼层数' },
  ESTIMATED_FROM_OFFICIAL_MAP: { en: 'Height: estimated from the official map', zh: '高度：根据官方地图估算' },
  CATEGORY_DEFAULT: { en: 'Height: default estimate', zh: '高度：默认估计值' },
};
