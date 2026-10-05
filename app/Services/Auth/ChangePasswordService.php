<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Enums\ChangePasswordResult;
use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ChangePasswordService
{
    public function change(
        User $user,
        string $currentPassword,
        string $newPassword,
    ): ChangePasswordResult {
        if (
            ! Hash::check(
                $currentPassword,
                $user->password,
            )
        ) {
            return ChangePasswordResult::InvalidCurrentPassword;
        }

        if (
            Hash::check(
                $newPassword,
                $user->password,
            )
        ) {
            return ChangePasswordResult::PasswordSameAsCurrent;
        }

        $user->forceFill([
            'password' =>
                Hash::make(
                    $newPassword,
                ),

            /*
             * Старые remember-me cookies
             * после смены пароля больше
             * не должны оставаться валидными.
             */
            'remember_token' =>
                Str::random(60),
        ]);

        $user->save();

        return ChangePasswordResult::Success;
    }
}