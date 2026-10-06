// RU, UZ and KK use decimal commas and non-breaking spaces.
// Pin the shared numeric convention so SSR and browsers with incomplete ICU agree.
const numberFormat = new Intl.NumberFormat('ru-RU');
export function formatOfficeNumber(value: number | bigint): string {
  return numberFormat.format(value);
}
