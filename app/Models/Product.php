<?php

namespace App\Models;

use Database\Factories\ProductFactory;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Product extends Model
{
    /** @use HasFactory<ProductFactory> */
    use HasFactory;

    protected $fillable = ['slug', 'category_key', 'sku', 'translations', 'gallery'];

    protected function casts(): array
    {
        return ['translations' => 'array', 'gallery' => 'array'];
    }

    public function regions(): HasMany
    {
        return $this->hasMany(ProductRegion::class);
    }
}
