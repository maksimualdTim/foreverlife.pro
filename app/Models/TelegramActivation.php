<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class TelegramActivation extends Model
{
    public const UPDATED_AT = null;

    protected $fillable = [
        'user_id',
        'telegram_user_id',
        'telegram_token_hash',
        'exchange_token_hash',
        'expires_at',
        'verified_at',
        'consumed_at',
    ];

    protected $hidden = [
        'telegram_token_hash',
        'exchange_token_hash',
    ];

    protected function casts(): array
    {
        return [
            'user_id' => 'integer',
            'telegram_user_id' => 'integer',

            'expires_at' => 'immutable_datetime',
            'verified_at' => 'immutable_datetime',
            'consumed_at' => 'immutable_datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'user_id',
        );
    }
}
