<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Enums\LoginResult;
use App\Enums\UserStatus;
use App\Models\User;
use Illuminate\Support\Facades\Auth;

class LoginService
{
    public function __construct(
        private readonly PasswordVerifier $passwordVerifier,
    ) {}

    public function login(
        string $phone,
        string $password,
        bool $remember,
    ): LoginResult {
        $user = User::query()
            ->where('phone', $phone)
            ->first();

        /*
         * Do not expose whether a phone exists.
         */
        if (
            ! $user
            || ! $this->passwordVerifier->verify(
                $user,
                $password,
            )
        ) {
            return LoginResult::InvalidCredentials;
        }

        /*
         * Status is checked only after password verification.
         *
         * This prevents using login as an account existence
         * enumeration endpoint.
         */
        if (
            $user->status
            === UserStatus::Blocked
        ) {
            return LoginResult::AccountBlocked;
        }

        if (
            $user->status
            !== UserStatus::Active
        ) {
            return LoginResult::AccountNotActive;
        }

        $this->passwordVerifier->rehashIfNeeded(
            $user,
            $password,
        );

        Auth::login(
            $user,
            $remember,
        );

        return LoginResult::Success;
    }
}
