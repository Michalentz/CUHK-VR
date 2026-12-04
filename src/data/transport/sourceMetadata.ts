import type { DataStatus, SourceId } from '../../types/transport';

export interface SourceInfo {
  id: SourceId;
  titleEn: string;
  titleZh: string;
  url?: string;
  /** date printed on the source, or its issue date */
  dated?: string;
  /** what happened when it was retrieved on 2026-12-04 */
  access: 'loaded' | 'unreachable' | 'owner';
}

/** The sources registered in docs/SOURCE_AUDIT.md §1 that the transport data relies on. */
export const SOURCES: Record<SourceId, SourceInfo> = {
  S2: { id: 'S2', titleEn: 'Official campus map (May 2026 edition)', titleZh: '官方校园导览图（2026年5月版）', url: 'https://www.cuhk.edu.cn/en/page/4908', dated: '2026-05', access: 'loaded' },
  S4: { id: 'S4', titleEn: 'Official shuttle timetable, effective 1 September 2026', titleZh: '官方校园穿梭巴士时刻表（2026年9月1日起生效）', url: 'https://www.cuhk.edu.cn/en/page/492', dated: '2026-09-01', access: 'loaded' },
  S4a: { id: 'S4a', titleEn: 'Archived shuttle timetable, effective 23 August 2025 (superseded)', titleZh: '存档时刻表（2025年8月23日起生效，已被取代）', url: 'https://web.archive.org/web/20251126162447/https://www.cuhk.edu.cn/en/page/492', dated: '2025-08-23', access: 'loaded' },
  S5: { id: 'S5', titleEn: 'Tencent Lab shuttle page (could not be reached)', titleZh: '腾讯实验室班车页面（无法访问）', url: 'https://tencentlab.cuhk.edu.cn/zh-hans/page/6185', access: 'unreachable' },
  S6: { id: 'S6', titleEn: 'Minerva College life guide (undated)', titleZh: '厚含书院生活指南（无日期）', url: 'https://minerva.cuhk.edu.cn/en/page/81', access: 'loaded' },
  S7: { id: 'S7', titleEn: 'OpenStreetMap (© OpenStreetMap contributors, ODbL)', titleZh: 'OpenStreetMap（© OpenStreetMap 贡献者，ODbL）', url: 'https://www.openstreetmap.org/relation/10129044', dated: '2026-12-04', access: 'loaded' },
  S9: { id: 'S9', titleEn: 'Academic calendar 2026-27 (tentative)', titleZh: '2026-27 学年校历（暂定）', url: 'https://registry.cuhk.edu.cn/en/page/277', access: 'loaded' },
  S10: { id: 'S10', titleEn: 'State Council 2026 public holiday notice', titleZh: '国务院办公厅关于2026年部分节假日安排的通知', url: 'https://www.news.cn/politics/20251104/88bcffd88ae249e58c699b8772548e3d/c.html', dated: '2025-11-04', access: 'loaded' },
  S11: { id: 'S11', titleEn: 'State Council 2027 public holiday notice', titleZh: '国务院办公厅关于2027年部分节假日安排的通知', url: 'https://www.gov.cn/zhengce/content/202611/content_7085101.htm', dated: '2026-11-05', access: 'loaded' },
  OWNER: { id: 'OWNER', titleEn: "Project owner's local knowledge (route map drawn 2026-12-04)", titleZh: '项目作者的实地了解（2026-12-04 手绘线路图）', access: 'owner' },
};

export const STATUS_LABEL: Record<DataStatus, { en: string; zh: string; tone: 'ok' | 'warn' | 'bad' | 'info' }> = {
  VERIFIED_IN_PRIMARY_TIMETABLE: { en: 'In the official timetable', zh: '见于官方时刻表', tone: 'ok' },
  VERIFIED_IN_SECONDARY_OFFICIAL_SOURCE: { en: 'In another official source', zh: '见于其他官方来源', tone: 'ok' },
  CONFLICTING_INFORMATION: { en: 'Sources disagree', zh: '来源信息冲突', tone: 'warn' },
  REQUIRES_MANUAL_CONFIRMATION: { en: 'Needs confirmation', zh: '有待确认', tone: 'warn' },
  SUPERSEDED: { en: 'Superseded', zh: '已被取代', tone: 'bad' },
  SOURCE_UNREACHABLE: { en: 'Source unreachable', zh: '来源无法访问', tone: 'bad' },
  TRIAL: { en: 'Trial service', zh: '试运行', tone: 'info' },
  OWNER_CONFIRMED: { en: 'Confirmed locally', zh: '经实地确认', tone: 'ok' },
};
