<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\TelegramActivation;
use App\Models\User;
use App\Services\Auth\RegistrationService;
use App\Services\Auth\TelegramActivationService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

final class RegistrationController extends Controller
{
    private const SESSION_KEY =
        'registration.pending';

    public function create(
        Request $request,
        TelegramActivationService $activations,
    ): Response|RedirectResponse {
        $pending =
            $request->session()->get(
                self::SESSION_KEY,
            );

        $registration = null;

        if (
            is_array($pending)
            && isset(
                $pending['user_id'],
                $pending['activation_id'],
                $pending['token'],
            )
        ) {
            $user =
                User::query()
                    ->find(
                        (int)
                        $pending[
                            'user_id'
                        ],
                    );

            $activation =
                TelegramActivation::query()
                    ->find(
                        (int)
                        $pending[
                            'activation_id'
                        ],
                    );

            if (
                $user !== null
                && $activation !== null
                && $activation->user_id
                    === $user->id
            ) {
                /*
                 * Например пользователь подтвердил
                 * Telegram, закрыл вкладку и вернулся.
                 */
                if (
                    $user->status
                    === UserStatus::Active
                    && $activation
                        ->verified_at
                    !== null
                ) {
                    Auth::login(
                        $user,
                    );

                    $request
                        ->session()
                        ->forget(
                            self::SESSION_KEY,
                        );

                    $request
                        ->session()
                        ->regenerate();

                    return redirect()->route(
                        'office',
                    );
                }

                if (
                    $user->status
                    === UserStatus::Pending
                ) {
                    $registration = [
                        'userId' => $user->id,

                        'phone' => $user->phone,

                        'activationUrl' => $activations
                            ->buildUrl(
                                (string)
                                $pending[
                                    'token'
                                ],
                            ),

                        'expiresAt' => $activation
                            ->expires_at
                            ->toISOString(),

                        'expired' => $activation
                            ->expires_at
                            ->lessThanOrEqualTo(now())
                            || $activation
                                ->revoked_at
                                !== null,
                    ];
                }
            }

            if (
                $registration
                === null
            ) {
                $request
                    ->session()
                    ->forget(
                        self::SESSION_KEY,
                    );
            }
        }

        return Inertia::render(
            'auth/register',
            [
                'pendingRegistration' => $registration,

                'offer' => $this->offer(),
            ],
        );
    }

    public function store(
        RegisterRequest $request,
        RegistrationService $service,
    ): RedirectResponse {
        $result =
            $service->register(
                data: $request
                    ->validated(),

                locale: app()
                    ->getLocale(),

                ipAddress: $request->ip(),

                userAgent: $request
                    ->userAgent(),
            );

        /*
         * Меняем session ID ещё до сохранения
         * registration context.
         */
        $request
            ->session()
            ->regenerate();

        $request
            ->session()
            ->put(
                self::SESSION_KEY,
                [
                    'user_id' => $result
                        ->user
                        ->id,

                    'activation_id' => $result
                        ->activation
                        ->activation
                        ->id,

                    /*
                     * В БД только hash.
                     *
                     * Raw token сохраняем в
                     * защищённой Laravel session.
                     */
                    'token' => $result
                        ->activation
                        ->token,
                ],
            );

        return redirect()->route(
            'register',
        );
    }

    public function activationStatus(
        Request $request,
    ): JsonResponse {
        $pending =
            $request->session()->get(
                self::SESSION_KEY,
            );

        if (
            ! is_array($pending)
            || ! isset(
                $pending['user_id'],
                $pending['activation_id'],
            )
        ) {
            return response()->json(
                [
                    'status' => 'missing',
                ],
                404,
            );
        }

        $activation =
            TelegramActivation::query()
                ->whereKey(
                    (int)
                    $pending[
                        'activation_id'
                    ],
                )
                ->where(
                    'user_id',
                    (int)
                    $pending[
                        'user_id'
                    ],
                )
                ->first();

        $user =
            User::query()
                ->find(
                    (int)
                    $pending[
                        'user_id'
                    ],
                );

        if (
            $activation === null
            || $user === null
        ) {
            $request
                ->session()
                ->forget(
                    self::SESSION_KEY,
                );

            return response()->json(
                [
                    'status' => 'missing',
                ],
                404,
            );
        }

        if (
            $activation
                ->verified_at
            !== null
            && $user->status
                === UserStatus::Active
        ) {
            Auth::login(
                $user,
            );

            $request
                ->session()
                ->forget(
                    self::SESSION_KEY,
                );

            /*
             * Именно здесь browser session
             * становится authenticated.
             */
            $request
                ->session()
                ->regenerate();

            return response()->json([
                'status' => 'authenticated',

                'redirect' => route(
                    'office',
                    absolute: false,
                ),
            ]);
        }

        if (
            $activation
                ->revoked_at
            !== null
            || $activation
                ->expires_at
                ->lessThanOrEqualTo(now())
        ) {
            return response()->json([
                'status' => 'expired',
            ]);
        }

        return response()->json([
            'status' => 'pending',
        ]);
    }

    public function resendActivation(
        Request $request,
        TelegramActivationService $activations,
    ): RedirectResponse {
        $pending =
            $request->session()->get(
                self::SESSION_KEY,
            );

        abort_unless(
            is_array($pending)
            && isset(
                $pending[
                    'user_id'
                ],
            ),
            404,
        );

        $user =
            User::query()
                ->whereKey(
                    (int)
                    $pending[
                        'user_id'
                    ],
                )
                ->where(
                    'status',
                    UserStatus::Pending,
                )
                ->firstOrFail();

        $issued =
            DB::transaction(
                fn () => $activations
                    ->issue(
                        $user,
                    ),
            );

        $request
            ->session()
            ->put(
                self::SESSION_KEY,
                [
                    'user_id' => $user->id,

                    'activation_id' => $issued
                        ->activation
                        ->id,

                    'token' => $issued
                        ->token,
                ],
            );

        return redirect()->route(
            'register',
        );
    }

    private function offer(): array
    {
        $locale =
            app()->getLocale();

        return [
            'version' => (string)
                config(
                    'registration.offer.version',
                ),

            'locale' => $locale,

            'url' => (string)
                config(
                    sprintf(
                        'registration.offer.documents.%s',
                        $locale,
                    ),
                    config(
                        'registration.offer.documents.ru',
                    ),
                ),
        ];
    }
}
