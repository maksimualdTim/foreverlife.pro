<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Jobs\SendUserTransferTelegramNotification;
use App\Models\LedgerAccount;
use App\Models\User;
use App\Services\Telegram\TelegramBot;
use App\Services\Wallet\TransferService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Queue;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class SendUserTransferTelegramNotificationTest extends TestCase
{
    use LazilyRefreshDatabase;

    #[TestWith(['ru', 'Вы получили'])]
    #[TestWith(['kk', 'Сіз'])]
    #[TestWith(['uz', 'Siz'])]
    public function test_transfer_dispatches_personal_notifications_and_sends_recipient_language(string $locale, string $text): void
    {
        config(['services.telegram.bot_token' => 'test-token']);
        Queue::fake();
        Http::preventStrayRequests();
        Http::fake(['https://api.telegram.org/bottest-token/sendMessage' => Http::response(['ok' => true])]);
        $sender = $this->partner('10.00', 123, 'ru');
        $recipient = $this->partner('0.00', 456, $locale);
        $idempotencyKey = (string) Str::uuid();
        $transaction = app(TransferService::class)->transfer($sender, $recipient->id, '2.50', $idempotencyKey);
        app(TransferService::class)->transfer($sender, $recipient->id, '2.50', $idempotencyKey);
        Queue::assertPushed(SendUserTransferTelegramNotification::class, 2);

        (new SendUserTransferTelegramNotification($transaction->id, $recipient->id))->handle(app(TelegramBot::class));

        Http::assertSent(fn ($request): bool => $request['chat_id'] === 456 && str_contains($request['text'], $text)
            && str_contains($request['text'], '2.50') && ! str_contains($request['text'], $sender->phone));
    }

    public function test_unlinked_user_does_not_receive_personal_telegram_notifications(): void
    {
        Queue::fake();
        Http::preventStrayRequests();
        $sender = $this->partner('10.00', null, 'ru');
        $recipient = $this->partner('0.00', null, 'ru');
        $transaction = app(TransferService::class)->transfer($sender, $recipient->id, '2.50', (string) Str::uuid());
        (new SendUserTransferTelegramNotification($transaction->id, $recipient->id))->handle(app(TelegramBot::class));
        Queue::assertNotPushed(SendUserTransferTelegramNotification::class);
        Http::assertNothingSent();
    }

    private function partner(string $balance, ?int $telegramUserId, string $locale): User
    {
        $user = User::factory()->create(['balance' => $balance, 'telegram_user_id' => $telegramUserId, 'telegram_locale' => $locale]);
        LedgerAccount::create(['user_id' => $user->id, 'type' => 'user', 'asset_code' => 'BALANCE']);

        return $user;
    }
}
