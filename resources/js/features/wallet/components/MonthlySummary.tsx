import {
    ArrowDownLeft,
    ArrowUpRight,
} from 'lucide-react';

import { formatMoney } from '../money';

type Props = {
    income: string;
    expense: string;
};

function currentMonthLabel(): string {
    const value =
        new Intl.DateTimeFormat(
            'ru-RU',
            {
                month: 'long',
            },
        ).format(new Date());

    return (
        value.charAt(0).toUpperCase()
        + value.slice(1)
    );
}

export function MonthlySummary({
    income,
    expense,
}: Props) {
    return (
        <section
            className="
                rounded-[28px]
                border border-default-200
                bg-content1
                p-5
                sm:p-6
                lg:p-7
            "
        >
            <div
                className="
                    flex items-center
                    justify-between gap-4
                "
            >
                <div>
                    <div
                        className="
                            text-sm
                            text-default-500
                        "
                    >
                        Операции
                    </div>

                    <h2
                        className="
                            mt-1 text-lg
                            font-semibold
                            text-foreground
                        "
                    >
                        За месяц
                    </h2>
                </div>

                <div
                    className="
                        rounded-full
                        bg-default-100
                        px-3 py-1.5
                        text-xs font-medium
                        text-default-600
                    "
                >
                    {currentMonthLabel()}
                </div>
            </div>

            <div
                className="
                    mt-6 grid
                    grid-cols-2 gap-3
                    lg:grid-cols-1
                    xl:grid-cols-2
                "
            >
                <div
                    className="
                        rounded-2xl
                        bg-rose-50
                        p-4
                        dark:bg-rose-500/10
                    "
                >
                    <div
                        className="
                            flex size-9
                            items-center
                            justify-center
                            rounded-xl
                            bg-rose-100
                            text-rose-600
                            dark:bg-rose-500/15
                            dark:text-rose-400
                        "
                    >
                        <ArrowUpRight
                            className="size-4"
                        />
                    </div>

                    <div
                        className="
                            mt-4 text-xs
                            text-default-500
                        "
                    >
                        Траты
                    </div>

                    <div
                        className="
                            mt-1 text-lg
                            font-semibold
                            text-rose-600
                            dark:text-rose-400
                        "
                    >
                        −{formatMoney(expense)}
                    </div>
                </div>

                <div
                    className="
                        rounded-2xl
                        bg-emerald-50
                        p-4
                        dark:bg-emerald-500/10
                    "
                >
                    <div
                        className="
                            flex size-9
                            items-center
                            justify-center
                            rounded-xl
                            bg-emerald-100
                            text-emerald-700
                            dark:bg-emerald-500/15
                            dark:text-emerald-400
                        "
                    >
                        <ArrowDownLeft
                            className="size-4"
                        />
                    </div>

                    <div
                        className="
                            mt-4 text-xs
                            text-default-500
                        "
                    >
                        Доходы
                    </div>

                    <div
                        className="
                            mt-1 text-lg
                            font-semibold
                            text-emerald-700
                            dark:text-emerald-400
                        "
                    >
                        +{formatMoney(income)}
                    </div>
                </div>
            </div>
        </section>
    );
}