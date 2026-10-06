<?php

declare(strict_types=1);

namespace App\Services\Telegram;

use Illuminate\Support\Facades\Http;
use RuntimeException;

final class TelegramTransferNotifier
{
    public function send(
        string $message,
    ): void {
        $token = config(
            'services.telegram.bot_token',
        );

        $chatId = config(
            'services.telegram.transfers_chat_id',
        );

        if (
            ! is_string($token)
            || $token === ''
        ) {
            throw new RuntimeException(
                'TELEGRAM_BOT_TOKEN is not configured.',
            );
        }

        if (
            $chatId === null
            || $chatId === ''
        ) {
            throw new RuntimeException(
                'TELEGRAM_TRANSFERS_CHAT_ID is not configured.',
            );
        }

        Http::timeout(10)
            ->retry(
                3,
                500,
            )
            ->post(
                sprintf(
                    'https://api.telegram.org/bot%s/sendMessage',
                    $token,
                ),
                [
                    'chat_id' => $chatId,

                    'text' => $message,
                ],
            )
            ->throw();
    }
}
