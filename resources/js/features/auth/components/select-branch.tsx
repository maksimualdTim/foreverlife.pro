import { Head, router } from '@inertiajs/react';
import { Building2, ChevronRight } from 'lucide-react';

type Account = {
    market: string;
    publicId: string;
    firstName: string;
    lastName: string;
};

export type Props = {
    accounts: Account[];
};

const MARKET_NAMES: Record<string, string> = {
    UZ: 'Узбекистан',
    KZ: 'Казахстан',
};

export default function SelectBranch({
    accounts,
}: Props) {
    const select = (
        market: string,
    ) => {
        router.post(
            '/login/branch',
            {
                market,
            },
            {
                preserveScroll: true,
            },
        );
    };

    return (
        <>
            <Head title="Выбор ветки" />

            <div className="w-full">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                        Выберите ветку
                    </h1>

                    <p className="mt-2 text-sm leading-6 text-default-500">
                        Для вашего аккаунта доступно
                        несколько партнерских веток.
                    </p>
                </div>

                <div className="mt-7 space-y-3">
                    {accounts.map(
                        (account) => (
                            <button
                                key={
                                    account.market
                                }
                                type="button"
                                onClick={() =>
                                    select(
                                        account.market,
                                    )
                                }
                                className="
                                    flex w-full
                                    items-center gap-4
                                    rounded-2xl
                                    border border-default-200
                                    bg-content1
                                    p-4 text-left
                                    transition
                                    hover:border-brand-action/40
                                    hover:bg-default-50
                                "
                            >
                                <div
                                    className="
                                        flex size-12
                                        shrink-0
                                        items-center
                                        justify-center
                                        rounded-2xl
                                        bg-brand-action/10
                                        text-brand-action
                                    "
                                >
                                    <Building2 className="size-5" />
                                </div>

                                <div className="min-w-0 flex-1">
                                    <div className="font-semibold text-foreground">
                                        {MARKET_NAMES[
                                            account.market
                                        ]
                                            ?? account.market}
                                    </div>

                                    <div className="mt-1 text-sm text-default-500">
                                        ID{' '}
                                        {
                                            account.publicId
                                        }
                                    </div>
                                </div>

                                <ChevronRight className="size-5 shrink-0 text-default-400" />
                            </button>
                        ),
                    )}
                </div>
            </div>
        </>
    );
}