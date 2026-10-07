<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

final class EnsureUserIsNotBanned
{
    private const IMPERSONATION_KEY =
        'impersonation.actor_id';

    public function handle(
        Request $request,
        Closure $next,
    ): Response {
        $user = $request->user();

        if (
            ! $user instanceof User ||
            $user->banned_at === null
        ) {
            return $next($request);
        }

        $actorId = session()->pull(
            self::IMPERSONATION_KEY,
        );

        // Если бан произошёл во время impersonation,
        // возвращаем администратора.
        if ($actorId) {
            $admin = User::query()
                ->find($actorId);

            if ($admin) {
                Auth::login(
                    $admin,
                );

                $request
                    ->session()
                    ->regenerate();

                return redirect()
                    ->route(
                        'admin.users.index',
                    )
                    ->with(
                        'error',
                        'Пользователь был заблокирован.',
                    );
            }
        }

        Auth::logout();

        $request
            ->session()
            ->invalidate();

        $request
            ->session()
            ->regenerateToken();

        return redirect()
            ->route('login');
    }
}
