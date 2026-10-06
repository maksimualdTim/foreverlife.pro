<?php

declare(strict_types=1);

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\Wallet\SearchTransferRecipientRequest;
use App\Http\Requests\Wallet\StoreTransferRequest;
use App\Models\User;
use App\Services\Wallet\TransferService;
use BackedEnum;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;

final class TransferController extends Controller
{
    public function recipients(
        SearchTransferRecipientRequest $request,
    ): JsonResponse {
        $actor = $request->user();

        if (! $this->isPartner($actor)) {
            abort(403);
        }

        $q = $request->validated('q');

        $digits = preg_replace(
            '/\D+/',
            '',
            $q,
        ) ?? '';

        $users = User::query()
            ->where(
                'role',
                'partner',
            )
            ->where(
                'status',
                'active',
            )
            ->where(
                'id',
                '!=',
                $actor->id,
            )
            ->where(
                function ($query) use (
                    $q,
                    $digits,
                ): void {
                    $query
                        ->where(
                            'public_id',
                            'ILIKE',
                            $q.'%',
                        )
                        ->orWhereRaw(
                            <<<'SQL'
                            CONCAT_WS(
                                ' ',
                                first_name,
                                last_name
                            ) ILIKE ?
                            SQL,
                            [
                                '%'.$q.'%',
                            ],
                        )
                        ->orWhereRaw(
                            <<<'SQL'
                            CONCAT_WS(
                                ' ',
                                last_name,
                                first_name
                            ) ILIKE ?
                            SQL,
                            [
                                '%'.$q.'%',
                            ],
                        );

                    if (
                        strlen($digits) >= 4
                    ) {
                        $query->orWhereRaw(
                            <<<'SQL'
                            REGEXP_REPLACE(
                                COALESCE(phone, ''),
                                '\D',
                                '',
                                'g'
                            ) LIKE ?
                            SQL,
                            [
                                '%'.$digits.'%',
                            ],
                        );
                    }
                },
            )
            ->limit(10)
            ->get([
                'id',
                'public_id',
                'first_name',
                'last_name',
                'phone',
                'market',
            ]);

        return response()->json([
            'data' => $users
                ->map(
                    static fn (
                        User $user,
                    ): array => [
                        'id' => $user->id,

                        'publicId' => $user->public_id,

                        'firstName' => $user->first_name,

                        'lastName' => $user->last_name,

                        'market' => $user->market,

                        'phone' => $user->phone,

                        'isOtherMarket' => $user->market
                            !== $actor->market,
                    ],
                )
                ->values(),
        ]);
    }

    public function store(
        StoreTransferRequest $request,
        TransferService $service,
    ): RedirectResponse {
        $service->transfer(
            actor: $request->user(),

            recipientId: $request->integer(
                'recipient_id',
            ),

            rawAmount: $request->string(
                'amount',
            )->toString(),

            requestId: $request->string(
                'request_id',
            )->toString(),
        );

        return back()->with(
            'success',
            'Средства успешно отправлены.',
        );
    }

    private function isPartner(
        User $user,
    ): bool {
        $role = $user->role;

        if ($role instanceof BackedEnum) {
            return $role->value
                === 'partner';
        }

        return $role === 'partner';
    }
}
