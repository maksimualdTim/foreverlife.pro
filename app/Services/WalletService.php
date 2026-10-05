<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\LedgerAccount;
use App\Models\LedgerEntry;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Pagination\CursorPaginator;
use RuntimeException;
use App\Http\Resources\LedgerTransactionResource;
use Illuminate\Http\Request;

final class WalletService
{
    private const ASSET = 'BALANCE';

    public function accountFor(
        User $user,
    ): LedgerAccount {
        $account = LedgerAccount::query()
            ->where('user_id', $user->id)
            ->where('asset_code', self::ASSET)
            ->first();

        if ($account === null) {
            throw new RuntimeException(
                sprintf(
                    'Ledger account not found for user_id=%d',
                    $user->id,
                ),
            );
        }

        return $account;
    }

    public function transactions(
        User $user,
        int $perPage = 30,
    ): CursorPaginator {
        $account = $this->accountFor($user);

        return LedgerEntry::query()
            ->with([
                'transaction',
                'counterpartyUser:id,public_id,first_name,last_name',
            ])
            ->where(
                'account_id',
                $account->id,
            )
            ->orderByDesc('occurred_at')
            ->orderByDesc('id')
            ->cursorPaginate(
                perPage: $perPage,
                cursorName: 'cursor',
            );
    }

    public function monthlySummary(
        User $user,
    ): array {
        $account = $this->accountFor($user);

        /*
         * Границы месяца считаем по времени пользователя,
         * а в БД отправляем UTC.
         */
        $now = CarbonImmutable::now(
            'Asia/Tashkent',
        );

        $from = $now
            ->startOfMonth();

        $to = $from
            ->addMonth();

        $row = LedgerEntry::query()
            ->where(
                'account_id',
                $account->id,
            )
            ->where(
                'occurred_at',
                '>=',
                $from->utc(),
            )
            ->where(
                'occurred_at',
                '<',
                $to->utc(),
            )
            ->selectRaw(
                <<<'SQL'
                COALESCE(
                    SUM(amount)
                    FILTER (WHERE amount > 0),
                    0
                ) AS income,

                COALESCE(
                    ABS(
                        SUM(amount)
                        FILTER (WHERE amount < 0)
                    ),
                    0
                ) AS expense
                SQL,
            )
            ->first();

        return [
            'income' => $this->money(
                $row?->income,
            ),

            'expense' => $this->money(
                $row?->expense,
            ),

            'from' => $from
                ->toDateString(),

            /*
             * frontend ожидает последний день периода,
             * поэтому здесь конец текущего месяца.
             */
            'to' => $to
                ->subDay()
                ->toDateString(),
        ];
    }

    public function transactionPage(
        Request $request,
        User $user,
        int $perPage = 30,
    ): array {
        $paginator = $this->transactions(
            user: $user,
            perPage: $perPage,
        );

        return [
            'data' =>
                LedgerTransactionResource::collection(
                    collect(
                        $paginator->items(),
                    ),
                )
                    ->resolve($request),

            'meta' => [
                'next_cursor' =>
                    $paginator
                        ->nextCursor()
                        ?->encode(),

                'has_more' =>
                    $paginator
                        ->hasMorePages(),
            ],
        ];
    }

    private function money(
        mixed $value,
    ): string {
        return \Brick\Math\BigDecimal::of(
            (string) ($value ?? '0'),
        )
            ->toScale(
                2,
                \Brick\Math\RoundingMode::HalfUp,
            )
            ->__toString();
    }
}