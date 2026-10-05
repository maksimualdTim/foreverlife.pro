<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\WalletService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class LedgerTransactionController extends Controller
{
    public function index(
        Request $request,
        WalletService $wallet,
    ): JsonResponse {
        $validated =
            $request->validate([
                'cursor' => [
                    'nullable',
                    'string',
                ],

                'limit' => [
                    'nullable',
                    'integer',
                    'min:1',
                    'max:100',
                ],
            ]);

        $limit = (int) (
            $validated['limit']
            ?? 30
        );

        return response()->json(
            $wallet->transactionPage(
                request: $request,
                user: $request->user(),
                perPage: $limit,
            ),
        );
    }
}
