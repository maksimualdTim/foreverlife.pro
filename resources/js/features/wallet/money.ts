import i18n from '@/i18n';
import { formatOfficeNumber } from '@/i18n/number';
export function moneyToMinorUnits(value: string): bigint {
  const normalized = value.trim();

  if (!normalized) {
    return 0n;
  }

  const negative = normalized.startsWith('-');

  const unsigned = normalized.replace(/^[+-]/, '');

  const [integerPart, fractionPart = ''] = unsigned.split('.');

  const fraction = fractionPart.padEnd(2, '0').slice(0, 2);

  const integer = integerPart === '' ? 0n : BigInt(integerPart);

  const result = integer * 100n + BigInt(fraction || '0');

  return negative ? -result : result;
}

export function signedTransactionAmount(
  amount: string,
  direction: 'credit' | 'debit',
): bigint {
  const value = moneyToMinorUnits(amount);

  return direction === 'credit' ? value : -value;
}

export function formatMinorUnits(
  value: bigint,
  options?: {
    sign?: boolean;
  },
): string {
  const negative = value < 0n;

  const absolute = negative ? -value : value;

  const major = absolute / 100n;

  const minor = absolute % 100n;

  let prefix = '';

  if (negative) {
    prefix = '−';
  } else if (options?.sign && value > 0n) {
    prefix = '+';
  }

  return `${prefix}${formatOfficeNumber(major)},${minor.toString().padStart(2, '0')}`;
}

export function formatMoney(value: string): string {
  return formatMinorUnits(moneyToMinorUnits(value));
}

/**
 * Для transfer input.
 *
 * Разрешаем:
 *
 * 4
 * 4.
 * 4.5
 * 4.55
 *
 * Всё остальное удаляем.
 */
export function sanitizeTransferAmount(raw: string): string {
  let value = raw.replace(',', '.').replace(/[^\d.]/g, '');

  /*
   * Оставляем только первую точку.
   */
  const firstDot = value.indexOf('.');

  if (firstDot !== -1) {
    value =
      value.slice(0, firstDot + 1) +
      value.slice(firstDot + 1).replace(/\./g, '');
  }

  /*
   * ".5" -> "0.5"
   */
  if (value.startsWith('.')) {
    value = `0${value}`;
  }

  const [integer = '', fraction] = value.split('.');

  /*
   * Backend разрешает максимум
   * DECIMAL(20,2):
   * 18 цифр + 2 decimals.
   */
  const safeInteger = integer.slice(0, 18);

  if (fraction === undefined) {
    return safeInteger;
  }

  return `${safeInteger}.${fraction.slice(0, 2)}`;
}

export function transferAmountError(
  amount: string,
  balance: string,
): string | null {
  if (amount === '') {
    return null;
  }

  /*
   * Во время ввода "4." временно разрешено.
   * Но отправлять такую строку нельзя.
   */
  if (!/^(?:0|[1-9]\d*)(?:\.\d{1,2})?$/.test(amount)) {
    return i18n.t('ui.amountInvalid');
  }

  const amountMinor = moneyToMinorUnits(amount);

  if (amountMinor <= 0n) {
    return i18n.t('ui.amountPositive');
  }

  const balanceMinor = moneyToMinorUnits(balance);

  if (amountMinor > balanceMinor) {
    return i18n.t('ui.insufficientFunds');
  }

  return null;
}
