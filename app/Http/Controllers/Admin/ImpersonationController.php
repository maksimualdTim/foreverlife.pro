<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Auth;

final class ImpersonationController extends Controller
{
    private const SESSION_KEY =
        'impersonation.actor_id';

    public function store(
        User $user,
    ): RedirectResponse {
        $admin = Auth::user();

        abort_unless(
            $admin instanceof User,
            401,
        );

        abort_if(
            session()->has(self::SESSION_KEY),
            422,
            'Impersonation уже активна.',
        );

        abort_if(
            $admin->id === $user->id,
            422,
            'Нельзя войти в собственный аккаунт.',
        );

        abort_if(
            $user->banned_at !== null,
            422,
            'Нельзя войти в заблокированный аккаунт.',
        );

        session()->put(
            self::SESSION_KEY,
            $admin->id,
        );

        Auth::login(
            $user,
        );

        request()
            ->session()
            ->regenerate();

        return redirect('/office');
    }

    public function destroy(): RedirectResponse
    {
        $actorId = session()->pull(
            self::SESSION_KEY,
        );

        abort_unless(
            $actorId,
            422,
            'Impersonation не активна.',
        );

        $admin = User::query()
            ->findOrFail(
                $actorId,
            );

        Auth::login(
            $admin,
        );

        request()
            ->session()
            ->regenerate();

        return redirect()
            ->route(
                'admin.users.index',
            );
    }
}
