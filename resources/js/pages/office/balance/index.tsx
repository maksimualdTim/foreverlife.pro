import { Head } from '@inertiajs/react';

import { BalanceCard } from '@/features/wallet/components/BalanceCard';
import { MonthlySummary } from '@/features/wallet/components/MonthlySummary';
import { TransactionFeed } from '@/features/wallet/components/TransactionFeed';
import type { BalancePageProps } from '@/features/wallet/types';
import { ReactNode } from 'react';
import { OfficeShell } from '@/features/office/components/office-shell';

export default function BalancePage({
    wallet,
    summary,
    transactions,
}: BalancePageProps) {
    return (
        <>
            <Head title="Баланс" />

            <main
                className="
                    mx-auto w-full
                    max-w-7xl
                    px-4
                    pb-10 pt-5
                    sm:px-6
                    lg:px-8
                    lg:pb-12
                    lg:pt-8
                "
            >
                <div
                    className="
                        mb-6
                        lg:mb-8
                    "
                >
                    <h1
                        className="
                            text-2xl font-semibold
                            tracking-tight
                            text-foreground
                            sm:text-3xl
                        "
                    >
                        Баланс
                    </h1>

                    <p
                        className="
                            mt-1 text-sm
                            text-default-500
                        "
                    >
                        Баланс и история операций
                    </p>
                </div>

                <div
                    className="
                        grid gap-4
                        lg:grid-cols-[minmax(0,1.65fr)_minmax(320px,0.75fr)]
                        lg:gap-5
                    "
                >
                    <BalanceCard
                        balance={
                            wallet.balance
                        }
                    />

                    <MonthlySummary
                        income={
                            summary.income
                        }
                        expense={
                            summary.expense
                        }
                    />
                </div>

                <div
                    className="
                        mt-8
                        lg:mt-10
                    "
                >
                    <TransactionFeed
                        initialPage={
                            transactions
                        }
                    />
                </div>
            </main>
        </>
    );
}
BalancePage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;