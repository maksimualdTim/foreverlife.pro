<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Enums\LoginResult;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use App\Services\Auth\LoginService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class LoginController extends Controller
{
    private const PENDING_BRANCH_KEY =
        'auth.pending_branch';

    private const PENDING_TTL_MINUTES = 5;

    public function create(Request $request): Response
    {
        return Inertia::render(
            'auth/login',
            ['passwordReset' => (bool) $request->session()->get('passwordReset', false)],
        );
    }

    public function store(
        LoginRequest $request,
        LoginService $loginService,
    ): RedirectResponse {
        /*
         * На всякий случай убираем старый
         * незавершённый branch login.
         */
        $request->session()->forget(
            self::PENDING_BRANCH_KEY,
        );

        $attempt = $loginService->login(
            phone: $request
                ->string('phone')
                ->toString(),

            password: $request
                ->string('password')
                ->toString(),

            remember: $request
                ->boolean('remember'),
        );

        if (
            $attempt->result
            === LoginResult::BranchSelectionRequired
        ) {
            /*
             * Credentials уже проверены.
             *
             * Меняем session id до создания
             * pending authorization state.
             */
            $request
                ->session()
                ->regenerate();

            $accounts = [];

            foreach (
                $attempt->branchUsers as $user
            ) {
                /*
                 * Сейчас один partner account
                 * на market благодаря unique
                 * (phone, market).
                 */
                $accounts[$user->market] =
                    $user->id;
            }

            $request
                ->session()
                ->put(
                    self::PENDING_BRANCH_KEY,
                    [
                        'accounts' => $accounts,

                        'remember' => $request->boolean(
                            'remember',
                        ),

                        'expires_at' => now()
                            ->addMinutes(
                                self::PENDING_TTL_MINUTES,
                            )
                            ->timestamp,
                    ],
                );

            return redirect()->route(
                'login.branch',
            );
        }

        if (
            $attempt->result
            !== LoginResult::Success
        ) {
            return back()
                ->withErrors([
                    'auth' => $attempt
                        ->result
                        ->value,
                ])
                ->onlyInput(
                    'phone',
                    'remember',
                );
        }

        /*
         * Protection against session fixation.
         */
        $request
            ->session()
            ->regenerate();

        if ($request->user()?->telegram_user_id === null) {
            return redirect()->route('telegram.link');
        }

        return redirect()->intended(
            route(
                'office',
                absolute: false,
            ),
        );
    }

    public function branch(
        Request $request,
    ): Response|RedirectResponse {
        $pending =
            $this->pendingBranch(
                $request,
            );

        if ($pending === null) {
            return redirect()->route(
                'login',
            );
        }

        $ids = array_values(
            $pending['accounts'],
        );

        $users = User::query()
            ->whereIn('id', $ids)
            ->get([
                'id',
                'market',
                'public_id',
                'first_name',
                'last_name',
            ])
            ->keyBy('id');

        $accounts = [];

        foreach (
            $pending['accounts'] as $market => $userId
        ) {
            $user =
                $users->get($userId);

            if ($user === null) {
                continue;
            }

            $accounts[] = [
                'market' => $market,

                'publicId' => $user->public_id,

                'firstName' => $user->first_name,

                'lastName' => $user->last_name,
            ];
        }

        if (count($accounts) < 2) {
            /*
             * Pending state повреждён или один аккаунт
             * исчез между запросами.
             */
            $request->session()->forget(
                self::PENDING_BRANCH_KEY,
            );

            return redirect()->route(
                'login',
            );
        }

        return Inertia::render(
            'auth/select-branch',
            [
                'accounts' => $accounts,
            ],
        );
    }

    public function selectBranch(
        Request $request,
        LoginService $loginService,
    ): RedirectResponse {
        $validated =
            $request->validate([
                'market' => [
                    'required',
                    'string',
                    'max:8',
                ],
            ]);

        $pending =
            $this->pendingBranch(
                $request,
            );

        if ($pending === null) {
            return redirect()
                ->route('login')
                ->withErrors([
                    'auth' => 'login_expired',
                ]);
        }

        $market = strtoupper(
            trim(
                $validated['market'],
            ),
        );

        /*
         * Client не может подставить произвольный
         * user_id.
         *
         * Разрешаем только аккаунт из session
         * после предыдущей password verification.
         */
        $userId =
            $pending['accounts'][$market]
            ?? null;

        if ($userId === null) {
            return back()->withErrors([
                'market' => 'invalid_branch',
            ]);
        }

        $result =
            $loginService
                ->loginSelectedPartner(
                    userId: (int) $userId,

                    remember: (bool)
                        $pending['remember'],
                );

        if (
            $result
            !== LoginResult::Success
        ) {
            $request->session()->forget(
                self::PENDING_BRANCH_KEY,
            );

            return redirect()
                ->route('login')
                ->withErrors([
                    'auth' => $result->value,
                ]);
        }

        $request->session()->forget(
            self::PENDING_BRANCH_KEY,
        );

        /*
         * Окончательная авторизация —
         * меняем session ID ещё раз.
         */
        $request
            ->session()
            ->regenerate();

        if ($request->user()?->telegram_user_id === null) {
            return redirect()->route('telegram.link');
        }

        return redirect()->intended(
            route(
                'office',
                absolute: false,
            ),
        );
    }

    public function destroy(
        Request $request,
    ): RedirectResponse {
        auth()->logout();

        $request
            ->session()
            ->invalidate();

        $request
            ->session()
            ->regenerateToken();

        return redirect()->route(
            'login',
        );
    }

    private function pendingBranch(
        Request $request,
    ): ?array {
        $pending =
            $request
                ->session()
                ->get(
                    self::PENDING_BRANCH_KEY,
                );

        if (! is_array($pending)) {
            return null;
        }

        if (
            ! isset(
                $pending['accounts'],
                $pending['remember'],
                $pending['expires_at'],
            )
        ) {
            $request->session()->forget(
                self::PENDING_BRANCH_KEY,
            );

            return null;
        }

        if (
            ! is_array(
                $pending['accounts'],
            )
        ) {
            $request->session()->forget(
                self::PENDING_BRANCH_KEY,
            );

            return null;
        }

        if (
            (int) $pending['expires_at']
            < now()->timestamp
        ) {
            $request->session()->forget(
                self::PENDING_BRANCH_KEY,
            );

            return null;
        }

        return $pending;
    }
}
