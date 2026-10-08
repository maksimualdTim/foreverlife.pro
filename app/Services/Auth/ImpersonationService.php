<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

final class ImpersonationService
{
    private const SESSION_KEY = 'impersonation.actor_id';

    public function isActive(Request $request): bool
    {
        return $this->adminActor($request) !== null;
    }

    public function hasSession(Request $request): bool
    {
        return $request->session()->has(self::SESSION_KEY);
    }

    public function clear(Request $request): void
    {
        $request->session()->forget(self::SESSION_KEY);
    }

    public function begin(Request $request, User $admin, User $user): void
    {
        abort_unless(
            $admin->role === UserRole::Admin && $admin->banned_at === null,
            403,
        );

        abort_if(
            $this->hasSession($request),
            422,
            'Impersonation уже активна.',
        );

        abort_if(
            $admin->is($user),
            422,
            'Нельзя войти в собственный аккаунт.',
        );

        $request->session()->put(self::SESSION_KEY, $admin->getKey());
        Auth::login($user);
        $request->session()->regenerate();
    }

    public function end(Request $request): User
    {
        $admin = $this->adminActor($request);

        abort_unless(
            $admin instanceof User,
            422,
            'Impersonation не активна.',
        );

        $this->clear($request);
        Auth::login($admin);
        $request->session()->regenerate();

        return $admin;
    }

    private function adminActor(Request $request): ?User
    {
        $target = $request->user();
        $actorId = $request->session()->get(self::SESSION_KEY);

        if (! $target instanceof User || ! is_numeric($actorId) || (int) $actorId < 1) {
            return null;
        }

        $admin = User::query()
            ->where('role', UserRole::Admin->value)
            ->whereNull('banned_at')
            ->find((int) $actorId);

        if (! $admin instanceof User || $admin->is($target)) {
            return null;
        }

        return $admin;
    }
}
