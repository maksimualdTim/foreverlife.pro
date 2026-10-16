<?php

declare(strict_types=1);

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;
use Illuminate\Support\Facades\Storage;

final class Package extends Model
{
    use HasFactory;

    protected $guarded = [];

    protected $appends = ['image_url'];

    public function getImageUrlAttribute(): ?string
    {
        return $this->image_path === null ? null : Storage::disk('public')->url($this->image_path);
    }

    protected function casts(): array
    {
        return ['prices' => 'array', 'pv' => 'decimal:2', 'activity_periods' => 'integer', 'is_active' => 'boolean'];
    }

    public function variants(): HasMany
    {
        return $this->hasMany(PackageVariant::class);
    }
}
