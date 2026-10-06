import i18n from './index';

const monthKeys = [
  'january',
  'february',
  'march',
  'april',
  'may',
  'june',
  'july',
  'august',
  'september',
  'october',
  'november',
  'december',
] as const;

export function officeDateParts(date: Date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Tashkent',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date);
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? '';
  return {
    year: part('year'),
    month: part('month'),
    day: part('day'),
    hour: part('hour'),
    minute: part('minute'),
  };
}

export function officeDateKey(date: Date): string {
  const { year, month, day } = officeDateParts(date);
  return `${year}-${month}-${day}`;
}

export function officeMonthLabel(date: Date): string {
  const { month } = officeDateParts(date);
  return i18n.t(`common.standaloneMonths.${monthKeys[Number(month) - 1]}`);
}

export function formatOfficeDate(date: Date, includeYear = false): string {
  const { year, month, day } = officeDateParts(date);
  const monthLabel = i18n.t(`common.months.${monthKeys[Number(month) - 1]}`);
  return `${Number(day)} ${monthLabel}${includeYear ? ` ${year}` : ''}`;
}

export function formatOfficeTime(date: Date): string {
  const { hour, minute } = officeDateParts(date);
  return `${hour}:${minute}`;
}
