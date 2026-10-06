<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Models\TelegramActivation;

final readonly class IssuedTelegramActivation
{
    public function __construct(
        public TelegramActivation $activation,

        public string $token,

        public string $url,
    ) {}
}
