<?php

declare(strict_types=1);

namespace App\Jobs;

use App\Enums\UserStatus;
use App\Models\LedgerTransaction;
use App\Models\User;
use App\Services\Telegram\TelegramBot;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

final class SendUserTransferTelegramNotification implements ShouldQueue
{
    use Queueable;

    public int $tries = 5;

    public function __construct(public readonly int $transactionId, public readonly int $userId) {}

    /** @return array<int, int> */
    public function backoff(): array
    {
        return [10, 30, 120, 300];
    }

    public function handle(TelegramBot $bot): void
    {
        $user = User::query()->find($this->userId);
        if ($user === null || $user->telegram_user_id === null || $user->banned_at !== null || $user->status !== UserStatus::Active) {
            return;
        }
        $transaction = LedgerTransaction::query()->findOrFail($this->transactionId);
        $metadata = $transaction->metadata;
        $isSender = ($metadata['sender']['id'] ?? null) === $user->id;
        $isRecipient = ($metadata['recipient']['id'] ?? null) === $user->id;
        if ($transaction->subtype !== 'partner_transfer' || (! $isSender && ! $isRecipient) || ! isset($metadata['amount'])) {
            return;
        }
        $counterparty = $metadata[$isSender ? 'recipient' : 'sender'];
        $bot->sendMessage($user->telegram_user_id,
            __('messages.'.($isSender ? 'telegramTransferSent' : 'telegramTransferReceived'),
                ['amount' => $metadata['amount'], 'name' => $counterparty['name']], $user->telegram_locale));
    }
}
