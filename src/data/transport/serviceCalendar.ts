import type { SourceId } from '../../types/transport';

export interface DateRange { from: string; to: string; nameEn: string; nameZh: string; source: SourceId }
export interface SpecialDate { date: string; nameEn: string; nameZh: string; source: SourceId }

/** Years whose State Council holiday notices are loaded (S10, S11). */
export const STATUTORY_YEARS = [2026, 2027];

/** Academic year covered by the loaded university calendar (S9, 2026-27, tentative). */
export const ACADEMIC_CALENDAR_RANGE = { from: '2026-08-01', to: '2027-07-31' };

/** Statutory public holidays (放假), from the State Council notices. */
export const STATUTORY_HOLIDAYS: DateRange[] = [
  { from: '2026-01-01', to: '2026-01-03', nameEn: "New Year's Day", nameZh: '元旦', source: 'S10' },
  { from: '2026-02-15', to: '2026-02-23', nameEn: 'Spring Festival', nameZh: '春节', source: 'S10' },
  { from: '2026-04-04', to: '2026-04-06', nameEn: 'Qingming Festival', nameZh: '清明节', source: 'S10' },
  { from: '2026-05-01', to: '2026-05-05', nameEn: 'Labour Day', nameZh: '劳动节', source: 'S10' },
  { from: '2026-06-19', to: '2026-06-21', nameEn: 'Dragon Boat Festival', nameZh: '端午节', source: 'S10' },
  { from: '2026-09-25', to: '2026-09-27', nameEn: 'Mid-Autumn Festival', nameZh: '中秋节', source: 'S10' },
  { from: '2026-10-01', to: '2026-10-07', nameEn: 'National Day', nameZh: '国庆节', source: 'S10' },
  { from: '2027-01-01', to: '2027-01-03', nameEn: "New Year's Day", nameZh: '元旦', source: 'S11' },
  { from: '2027-02-05', to: '2027-02-13', nameEn: 'Spring Festival', nameZh: '春节', source: 'S11' },
  { from: '2027-04-03', to: '2027-04-05', nameEn: 'Qingming Festival', nameZh: '清明节', source: 'S11' },
  { from: '2027-05-01', to: '2027-05-05', nameEn: 'Labour Day', nameZh: '劳动节', source: 'S11' },
  { from: '2027-06-09', to: '2027-06-09', nameEn: 'Dragon Boat Festival', nameZh: '端午节', source: 'S11' },
  { from: '2027-09-15', to: '2027-09-15', nameEn: 'Mid-Autumn Festival', nameZh: '中秋节', source: 'S11' },
  { from: '2027-10-01', to: '2027-10-07', nameEn: 'National Day', nameZh: '国庆节', source: 'S11' },
];

/** Weekend days that are official working days (调休上班). */
export const MAKEUP_WORKDAYS: SpecialDate[] = [
  { date: '2026-01-04', nameEn: "Make-up workday (New Year's Day)", nameZh: '元旦调休上班', source: 'S10' },
  { date: '2026-02-14', nameEn: 'Make-up workday (Spring Festival)', nameZh: '春节调休上班', source: 'S10' },
  { date: '2026-02-28', nameEn: 'Make-up workday (Spring Festival)', nameZh: '春节调休上班', source: 'S10' },
  { date: '2026-05-09', nameEn: 'Make-up workday (Labour Day)', nameZh: '劳动节调休上班', source: 'S10' },
  { date: '2026-09-20', nameEn: 'Make-up workday (National Day); university class make-up day', nameZh: '国庆节调休上班；学校补课日', source: 'S10' },
  { date: '2026-10-10', nameEn: 'Make-up workday (National Day)', nameZh: '国庆节调休上班', source: 'S10' },
  { date: '2027-01-31', nameEn: 'Make-up workday (Spring Festival)', nameZh: '春节调休上班', source: 'S11' },
  { date: '2027-02-14', nameEn: 'Make-up workday (Spring Festival)', nameZh: '春节调休上班', source: 'S11' },
  { date: '2027-05-08', nameEn: 'Make-up workday (Labour Day)', nameZh: '劳动节调休上班', source: 'S11' },
  { date: '2027-09-26', nameEn: 'Make-up workday (National Day)', nameZh: '国庆节调休上班', source: 'S11' },
  { date: '2027-10-09', nameEn: 'Make-up workday (National Day)', nameZh: '国庆节调休上班', source: 'S11' },
];

/** Course examination periods (S9). */
export const EXAM_PERIODS: DateRange[] = [
  { from: '2026-12-20', to: '2026-12-27', nameEn: 'Course examinations (Term 1)', nameZh: '第一学期期末考试', source: 'S9' },
  { from: '2027-05-15', to: '2027-05-22', nameEn: 'Course examinations (Term 2)', nameZh: '第二学期期末考试', source: 'S9' },
  { from: '2027-07-19', to: '2027-07-21', nameEn: 'Course examinations (Summer Session)', nameZh: '暑期学期考试', source: 'S9' },
];

/** University-only breaks (S9) that are not statutory holidays. Which timetable runs is not published. */
export const UNIVERSITY_BREAKS: DateRange[] = [
  { from: '2026-12-28', to: '2027-01-10', nameEn: 'Independent Exploration Period', nameZh: '自主探索期', source: 'S9' },
  { from: '2027-01-25', to: '2027-02-14', nameEn: 'Chinese New Year Holiday (university)', nameZh: '学校春节假期', source: 'S9' },
];
