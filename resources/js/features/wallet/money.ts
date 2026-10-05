export function moneyToMinorUnits(
    value: string,
): bigint {
    const normalized = value.trim();

    if (!normalized) {
        return 0n;
    }

    const negative =
        normalized.startsWith('-');

    const unsigned = normalized.replace(
        /^[+-]/,
        '',
    );

    const [integerPart, fractionPart = ''] =
        unsigned.split('.');

    const fraction = fractionPart
        .padEnd(2, '0')
        .slice(0, 2);

    const integer =
        integerPart === ''
            ? 0n
            : BigInt(integerPart);

    const result =
        integer * 100n
        + BigInt(fraction || '0');

    return negative
        ? -result
        : result;
}

export function signedTransactionAmount(
    amount: string,
    direction: 'credit' | 'debit',
): bigint {
    const value =
        moneyToMinorUnits(amount);

    return direction === 'credit'
        ? value
        : -value;
}

export function formatMinorUnits(
    value: bigint,
    options?: {
        sign?: boolean;
    },
): string {
    const negative = value < 0n;

    const absolute =
        negative
            ? -value
            : value;

    const major =
        absolute / 100n;

    const minor =
        absolute % 100n;

    let prefix = '';

    if (negative) {
        prefix = '−';
    } else if (
        options?.sign
        && value > 0n
    ) {
        prefix = '+';
    }

    return `${prefix}${major.toLocaleString('ru-RU')},${minor
        .toString()
        .padStart(2, '0')}`;
}

export function formatMoney(
    value: string,
): string {
    return formatMinorUnits(
        moneyToMinorUnits(value),
    );
}