<?php

declare(strict_types=1);

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Services\WalletService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class BalanceController extends Controller
{
    public function __invoke(
        Request $request,
        WalletService $wallet,
    ): Response {
        $user = $request->user();

        return Inertia::render(
            'office/balance/index',
            [
                'wallet' => [
                    /*
                     * Пока это projection.
                     *
                     * Не считаем весь ledger при каждом
                     * открытии страницы.
                     */
                    'balance' =>
                        (string) $user->balance,

                    'asset' =>
                        'BALANCE',
                ],

                'summary' =>
                    $wallet->monthlySummary(
                        $user,
                    ),

                'transactions' =>
                    $wallet->transactionPage(
                        request: $request,
                        user: $user,
                        perPage: 30,
                    ),
            ],
        );
    }
}