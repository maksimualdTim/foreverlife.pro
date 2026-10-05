import {
    Plus,
    Send,
    WalletCards,
} from 'lucide-react';

import { formatMoney } from '../money';

type Props = {
    balance: string;
};

export function BalanceCard({
    balance,
}: Props) {
    return (
        <section
            className="
                relative overflow-hidden rounded-[28px]
                bg-gradient-to-br
                from-brand-action
                via-brand-action
                to-brand-purple
                p-6 text-white
                shadow-sm
                sm:p-7
                lg:min-h-[260px]
                lg:p-8
            "
        >
            <div
                className="
                    pointer-events-none
                    absolute -right-16 -top-20
                    size-64 rounded-full
                    bg-white/5 blur-2xl
                "
            />

            <div
                className="
                    pointer-events-none
                    absolute -bottom-24 -left-10
                    size-64 rounded-full
                    bg-brand-gold/10 blur-2xl
                "
            />

            <div className="relative flex h-full flex-col">
                <div
                    className="
                        flex items-center gap-2
                        text-sm font-medium
                        text-white/70
                    "
                >
                    <WalletCards className="size-4" />

                    <span>Ваш баланс</span>
                </div>

                <div className="mt-4">
                    <div
                        className="
                            text-3xl font-semibold
                            tracking-tight
                            sm:text-4xl
                            lg:text-5xl
                        "
                    >
                        {formatMoney(balance)}
                    </div>
                </div>

                <div
                    className="
                        mt-7 grid grid-cols-2 gap-3
                        lg:mt-auto lg:max-w-md
                    "
                >
                    <button
                        type="button"
                        disabled
                        className="
                            flex h-12 items-center
                            justify-center gap-2
                            rounded-2xl
                            bg-white
                            px-4
                            text-sm font-semibold
                            text-brand-action
                            shadow-sm
                            transition
                            disabled:cursor-default
                        "
                    >
                        <Plus className="size-4" />

                        Пополнить
                    </button>

                    <button
                        type="button"
                        disabled
                        className="
                            flex h-12 items-center
                            justify-center gap-2
                            rounded-2xl
                            border border-white/15
                            bg-white/10
                            px-4
                            text-sm font-semibold
                            text-white
                            backdrop-blur-sm
                            disabled:cursor-default
                        "
                    >
                        <Send className="size-4" />

                        Отправить
                    </button>
                </div>
            </div>
        </section>
    );
}