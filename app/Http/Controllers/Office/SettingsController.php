<?php

declare(strict_types=1);

namespace App\Http\Controllers\Office;

use App\Enums\ChangePasswordResult;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\ChangePasswordRequest;
use App\Services\Auth\ChangePasswordService;
use Illuminate\Http\JsonResponse;
use Inertia\Inertia;
use Inertia\Response;

class SettingsController extends Controller
{
    public function __construct(
        private readonly ChangePasswordService $changePasswordService,
    ) {
    }

    public function index(): Response
    {
        return Inertia::render(
            'office/settings/index',
        );
    }

    public function updatePassword(
        ChangePasswordRequest $request,
    ): JsonResponse {
        $validated =
            $request->validated();

        $result =
            $this->changePasswordService
                ->change(
                    user:
                        $request->user(),

                    currentPassword:
                        $validated[
                            'current_password'
                        ],

                    newPassword:
                        $validated[
                            'new_password'
                        ],
                );

        if (
            $result
            ===
            ChangePasswordResult::InvalidCurrentPassword
        ) {
            return response()->json(
                [
                    'code' =>
                        $result->value,

                    'message' =>
                        'Current password is invalid.',
                ],
                422,
            );
        }

        if (
            $result
            ===
            ChangePasswordResult::PasswordSameAsCurrent
        ) {
            return response()->json(
                [
                    'code' =>
                        $result->value,

                    'message' =>
                        'New password must differ from current password.',
                ],
                422,
            );
        }

        /*
         * Пользователь остаётся авторизован,
         * но ID текущей session меняется.
         */
        $request
            ->session()
            ->regenerate();

        return response()->json([
            'ok' => true,
        ]);
    }
}