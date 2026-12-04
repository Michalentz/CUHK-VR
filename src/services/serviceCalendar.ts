import {
  ACADEMIC_CALENDAR_RANGE, EXAM_PERIODS, MAKEUP_WORKDAYS, STATUTORY_HOLIDAYS, STATUTORY_YEARS, UNIVERSITY_BREAKS,
  type DateRange,
} from '../data/transport/serviceCalendar';
import type { DayType } from '../types/transport';
import { weekdayOf } from './campusTime';

export type ServiceRule =
  | 'STATUTORY_HOLIDAY'
  | 'MAKEUP_IN_UNIVERSITY_BREAK'
  | 'MAKEUP_WORKDAY'
  | 'EXAM_DAY'
  | 'UNIVERSITY_BREAK'
  | 'WEEKEND'
  | 'WEEKDAY';

export interface Bilingual { en: string; zh: string }

export interface ServiceDay {
  date: string;
  /** which printed timetable applies */
  dayType: DayType;
  rule: ServiceRule;
  /** false when the timetable for this kind of day is not published and is assumed */
  verified: boolean;
  /** holiday, make-up day, exam period or break this date falls in */
  occasion?: Bilingual;
  /** notes the app must show alongside the timetable */
  disclosures: Bilingual[];
}

const inRange = (date: string, r: DateRange) => date >= r.from && date <= r.to;
const find = (list: DateRange[], date: string) => list.find((r) => inRange(date, r));

/**
 * Which shuttle timetable runs on a date (Asia/Shanghai). Rules in priority order, from
 * docs/TRANSPORT_DATA_VERIFICATION.md §6.1:
 *  1 statutory holiday → weekend timetable
 *  2 make-up workday inside a university-only break → working timetable, unverified
 *  3 make-up workday → working timetable
 *  4 exam day → working timetable (assumed on weekends)
 *  5 university-only break → normal weekly timetable, unverified
 *  6 Saturday/Sunday → weekend timetable
 *  7 Monday–Friday → working timetable
 * Outside the loaded years: normal weekly timetable, with a disclosure.
 */
export function resolveServiceDay(date: string): ServiceDay {
  const year = Number(date.slice(0, 4));
  const weekend = [0, 6].includes(weekdayOf(date));
  const disclosures: Bilingual[] = [];
  if (!STATUTORY_YEARS.includes(year)) {
    disclosures.push({ en: `Public holidays for ${year} are not loaded: the normal weekly timetable is shown.`, zh: `未载入${year}年法定节假日：按常规每周时刻表显示。` });
  }
  const academicLoaded = date >= ACADEMIC_CALENDAR_RANGE.from && date <= ACADEMIC_CALENDAR_RANGE.to;

  const holiday = find(STATUTORY_HOLIDAYS, date);
  if (holiday) return { date, dayType: 'weekend', rule: 'STATUTORY_HOLIDAY', verified: true, occasion: { en: holiday.nameEn, zh: holiday.nameZh }, disclosures };

  const uniBreak = academicLoaded ? find(UNIVERSITY_BREAKS, date) : undefined;
  const makeup = MAKEUP_WORKDAYS.find((d) => d.date === date);
  if (makeup && uniBreak) {
    disclosures.push({ en: 'Special day: an official working day inside a university break. Timetable not verified; the working-day timetable is assumed.', zh: '特殊日期：学校假期内的调休工作日。时刻表未经核实，暂按工作日时刻表。' });
    return { date, dayType: 'working', rule: 'MAKEUP_IN_UNIVERSITY_BREAK', verified: false, occasion: { en: makeup.nameEn, zh: makeup.nameZh }, disclosures };
  }
  if (makeup) return { date, dayType: 'working', rule: 'MAKEUP_WORKDAY', verified: true, occasion: { en: makeup.nameEn, zh: makeup.nameZh }, disclosures };

  const exam = academicLoaded ? find(EXAM_PERIODS, date) : undefined;
  if (exam) {
    if (weekend) disclosures.push({ en: 'Exam day: the "Working & Exam Days" timetable is assumed to run at the weekend too.', zh: '考试日：假定周末亦按“工作及考试日”时刻表运行。' });
    return { date, dayType: 'working', rule: 'EXAM_DAY', verified: !weekend, occasion: { en: exam.nameEn, zh: exam.nameZh }, disclosures };
  }
  if (uniBreak) {
    disclosures.push({ en: 'University break: which timetable runs is not published; the normal weekly timetable is shown.', zh: '学校假期：未公布运行哪套时刻表，按常规每周时刻表显示。' });
    return { date, dayType: weekend ? 'weekend' : 'working', rule: 'UNIVERSITY_BREAK', verified: false, occasion: { en: uniBreak.nameEn, zh: uniBreak.nameZh }, disclosures };
  }
  return weekend
    ? { date, dayType: 'weekend', rule: 'WEEKEND', verified: true, disclosures }
    : { date, dayType: 'working', rule: 'WEEKDAY', verified: true, disclosures };
}
