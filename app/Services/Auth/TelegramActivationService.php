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
    public function __construct(private readonly PhoneNormalizer $phones) {}

    public function issue(User $user): IssuedTelegramActivation
    {
        return DB::transaction(function () use ($user): IssuedTelegramActivation {
            $pendingUser = User::query()->lockForUpdate()->findOrFail($user->id);

            if ($pendingUser->status !== UserStatus::Pending) {
                throw new RuntimeException('Only pending accounts can be activated.');
            }

            $token = $this->generateToken();
            $url = $this->buildUrl($token);

            TelegramActivation::query()->where('user_id', $pendingUser->id)
                ->whereNull('verified_at')->whereNull('revoked_at')
                ->update(['revoked_at' => now()]);

            $activation = TelegramActivation::query()->create([
                'user_id' => $pendingUser->id,
                'token_hash' => hash('sha256', $token),
                'telegram_user_id' => null,
                'expires_at' => now()->addMinutes((int) config('registration.activation_ttl_minutes', 30)),
                'verified_at' => null,
                'revoked_at' => null,
                'created_at' => now(),
            ]);

            return new IssuedTelegramActivation($activation, $token, $url);
        });
    }

    public function buildUrl(string $token): string
    {
        $username = trim((string) config('services.telegram.bot_username'), '@ ');

        if ($username === '') {
            throw new RuntimeException('Telegram bot username is not configured.');
        }

        return sprintf('https://t.me/%s?start=%s', $username, $token);
    }

    public function bindTelegramUser(string $token, int $telegramUserId): TelegramActivation
    {
        if ($telegramUserId <= 0) {
            throw new RuntimeException('Telegram user ID is invalid.');
        }

        return DB::transaction(function () use ($token, $telegramUserId): TelegramActivation {
            $candidate = TelegramActivation::query()->where('token_hash', hash('sha256', $token))->first();

            if ($candidate === null) {
                throw new RuntimeException('Activation token is invalid.');
            }

            // Use the same user-before-activation lock order for issue, bind and verification.
            $user = User::query()->lockForUpdate()->findOrFail($candidate->user_id);
            $activation = TelegramActivation::query()->lockForUpdate()->findOrFail($candidate->id);

            $this->assertPending($user, $activation);

            if ($activation->telegram_user_id !== null && $activation->telegram_user_id !== $telegramUserId) {
                throw new RuntimeException('Activation token is already bound.');
            }

            $activation->forceFill(['telegram_user_id' => $telegramUserId])->save();

            return $activation;
        });
    }

    public function verifyContact(int $telegramUserId, string $telegramPhone, ?string $telegramUsername): User
    {
        return DB::transaction(function () use ($telegramUserId, $telegramPhone, $telegramUsername): User {
            DB::select('SELECT pg_advisory_xact_lock(hashtextextended(?, 0))', ['telegram:'.$telegramUserId]);

            $candidate = TelegramActivation::query()->where('telegram_user_id', $telegramUserId)
                ->whereNull('verified_at')->whereNull('revoked_at')->where('expires_at', '>', now())
                ->latest('id')->first();

            if ($candidate === null) {
                throw new RuntimeException('Activation not found.');
            }

            $user = User::query()->lockForUpdate()->findOrFail($candidate->user_id);
            $activation = TelegramActivation::query()->lockForUpdate()->findOrFail($candidate->id);
            $this->assertPending($user, $activation);

            if ($activation->telegram_user_id !== $telegramUserId) {
                throw new RuntimeException('Activation binding changed.');
            }

            if ($this->phones->normalize($telegramPhone) !== $user->phone) {
                throw new RuntimeException('Telegram phone does not match registration phone.');
            }

            if (User::withTrashed()->where('telegram_user_id', $telegramUserId)->where('id', '!=', $user->id)->exists()) {
                throw new RuntimeException('Telegram account is already linked.');
            }

            $now = now();
            $user->forceFill([
                'telegram_user_id' => $telegramUserId,
                'telegram_username' => $telegramUsername,
                'status' => UserStatus::Active,
                'phone_verified_at' => $now,
                'activated_at' => $now,
            ])->save();
            $activation->forceFill(['verified_at' => $now])->save();

            return $user;
        });
    }

    private function assertPending(User $user, TelegramActivation $activation): void
    {
        if ($user->status !== UserStatus::Pending || $activation->verified_at !== null
            || $activation->revoked_at !== null || $activation->expires_at->lessThanOrEqualTo(now())) {
            throw new RuntimeException('Activation token is invalid.');
        }
    }

    private function generateToken(): string
    {
        return rtrim(strtr(base64_encode(random_bytes(32)), '+/', '-_'), '=');
    }
}
