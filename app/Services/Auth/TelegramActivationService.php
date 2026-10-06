<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Enums\UserStatus;
use App\Models\TelegramActivation;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use RuntimeException;

final class TelegramActivationService
{
    public function issue(
        User $user,
    ): IssuedTelegramActivation {
        TelegramActivation::query()
            ->where(
                'user_id',
                $user->id,
            )
            ->whereNull(
                'verified_at',
            )
            ->whereNull(
                'revoked_at',
            )
            ->update([
                'revoked_at' => now(),
            ]);

        $token =
            $this->generateToken();

        $expiresAt =
            now()->addMinutes(
                (int)
                config(
                    'registration.activation_ttl_minutes',
                    30,
                ),
            );

        $activation =
            TelegramActivation::query()
                ->create([
                    'user_id' => $user->id,

                    'token_hash' => hash(
                        'sha256',
                        $token,
                    ),

                    'telegram_user_id' => null,

                    'expires_at' => $expiresAt,

                    'verified_at' => null,

                    'revoked_at' => null,

                    'created_at' => now(),
                ]);

        return new IssuedTelegramActivation(
            activation: $activation,

            token: $token,

            url: $this->buildUrl(
                $token,
            ),
        );
    }

    public function buildUrl(
        string $token,
    ): string {
        $username =
            trim(
                (string)
                config(
                    'services.telegram.bot_username',
                ),
                '@ ',
            );

        if ($username === '') {
            throw new RuntimeException(
                'Telegram bot username is not configured.',
            );
        }

        return sprintf(
            'https://t.me/%s?start=%s',
            $username,
            $token,
        );
    }

    public function bindTelegramUser(
        string $token,
        int $telegramUserId,
    ): TelegramActivation {
        $activation =
            TelegramActivation::query()
                ->where(
                    'token_hash',
                    hash(
                        'sha256',
                        $token,
                    ),
                )
                ->whereNull(
                    'verified_at',
                )
                ->whereNull(
                    'revoked_at',
                )
                ->where(
                    'expires_at',
                    '>',
                    now(),
                )
                ->first();

        if ($activation === null) {
            throw new RuntimeException(
                'Activation token is invalid.',
            );
        }

        $activation->forceFill([
            'telegram_user_id' => $telegramUserId,
        ])->save();

        return $activation;
    }

    public function verifyContact(
        int $telegramUserId,
        string $telegramPhone,
        ?string $telegramUsername,
    ): User {
        return DB::transaction(
            function () use (
                $telegramUserId,
                $telegramPhone,
                $telegramUsername,
            ): User {
                $activation =
                    TelegramActivation::query()
                        ->where(
                            'telegram_user_id',
                            $telegramUserId,
                        )
                        ->whereNull(
                            'verified_at',
                        )
                        ->whereNull(
                            'revoked_at',
                        )
                        ->where(
                            'expires_at',
                            '>',
                            now(),
                        )
                        ->latest('id')
                        ->lockForUpdate()
                        ->first();

                if (
                    $activation === null
                ) {
                    throw new RuntimeException(
                        'Activation not found.',
                    );
                }

                $user =
                    User::query()
                        ->whereKey(
                            $activation->user_id,
                        )
                        ->lockForUpdate()
                        ->firstOrFail();

                $normalizedPhone =
                    app(
                        PhoneNormalizer::class,
                    )->normalize(
                        $telegramPhone,
                    );

                if (
                    $normalizedPhone
                    !== $user->phone
                ) {
                    throw new RuntimeException(
                        'Telegram phone does not match registration phone.',
                    );
                }

                $telegramUsed =
                    User::query()
                        ->where(
                            'telegram_user_id',
                            $telegramUserId,
                        )
                        ->where(
                            'id',
                            '!=',
                            $user->id,
                        )
                        ->exists();

                if ($telegramUsed) {
                    throw new RuntimeException(
                        'Telegram account is already linked.',
                    );
                }

                $now = now();

                $user->forceFill([
                    'telegram_user_id' => $telegramUserId,

                    'telegram_username' => $telegramUsername,

                    'status' => UserStatus::Active,

                    'phone_verified_at' => $now,

                    'activated_at' => $now,
                ])->save();

                $activation
                    ->forceFill([
                        'verified_at' => $now,
                    ])
                    ->save();

                return $user;
            },
        );
    }

    private function generateToken(): string
    {
        return rtrim(
            strtr(
                base64_encode(
                    random_bytes(32),
                ),
                '+/',
                '-_',
            ),
            '=',
        );
    }
}
