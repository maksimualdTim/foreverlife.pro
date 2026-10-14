<?php

declare(strict_types=1);

namespace App\Models;

use App\Enums\UserRole;
use App\Enums\UserStatus;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory;
    use Notifiable;
    use SoftDeletes;

    protected $fillable = [
        'public_id',
        'market',
        'first_name',
        'last_name',
        'phone',
        'password',
        'sponsor_id',
        'balance',
        'telegram_user_id',
        'telegram_username',
        'telegram_locale',
        'status',
        'role',
        'phone_verified_at',
        'activated_at',
    ];

    protected $hidden = [
        'password',
        'remember_token',
    ];

    protected function casts(): array
    {
        return [
            'password' => 'hashed',

            'balance' => 'decimal:2',
            'expected_income' => 'decimal:2',

            'current_rank' => 'integer',

            'telegram_user_id' => 'integer',

            'status' => UserStatus::class,
            'role' => UserRole::class,

            'phone_verified_at' => 'immutable_datetime',
            'activated_at' => 'immutable_datetime',
            'banned_at' => 'datetime',
        ];
    }

    public function isPartner(): bool
    {
        return $this->role === UserRole::Partner;
    }

    public function sponsor(): BelongsTo
    {
        return $this->belongsTo(
            User::class,
            'sponsor_id',
        );
    }

    public function personalPartners(): HasMany
    {
        return $this->hasMany(
            User::class,
            'sponsor_id',
        );
    }

    public function treeNode(): HasOne
    {
        return $this->hasOne(
            BinaryTreeNode::class,
            'user_id',
        );
    }

    public function telegramVerifications(): HasMany
    {
        return $this->hasMany(
            TelegramVerification::class,
            'user_id',
        );
    }

    public function rankHistory(): HasMany
    {
        return $this->hasMany(
            UserRankHistory::class,
            'user_id',
        );
    }

    public function binaryVolume(): HasOne
    {
        return $this->hasOne(
            BinaryTreeVolume::class,
            'user_id',
        );
    }

    public function ledgerAccount(): HasOne
    {
        return $this->hasOne(LedgerAccount::class, 'user_id');
    }
}
