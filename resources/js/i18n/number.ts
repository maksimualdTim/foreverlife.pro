// RU, UZ and KK use decimal commas and non-breaking spaces.
// Pin the shared numeric convention so SSR and browsers with incomplete ICU agree.
const numberFormat = new Intl.NumberFormat('ru-RU');
export function formatOfficeNumber(value: number | bigint): string {
  return numberFormat.format(value);
}

export function formatOfficeDecimal(value: string): string {
  const normalized = value.trim();
  const negative = normalized.startsWith('-');
  const [integerPart, fractionPart = ''] = normalized
    .replace(/^[+-]/, '')
    .split('.');
  const integer = BigInt(integerPart || '0');
  const fraction = fractionPart.replace(/0+$/, '');
  const prefix = negative && (integer !== 0n || fraction !== '') ? '−' : '';

  return `${prefix}${formatOfficeNumber(integer)}${fraction ? `,${fraction}` : ''}`;
}
