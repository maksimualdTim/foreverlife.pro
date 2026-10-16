<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Favorite;
use App\Models\Package;
use App\Models\Product;
use App\Models\User;
use Illuminate\Auth\Access\AuthorizationException;
use Illuminate\Database\Eloquent\ModelNotFoundException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

final class ShoppingIntentService
{
    public function __construct(private readonly CartService $cart) {}

    /** @param array<string, mixed> $data */
    public function favorite(Request $request, array $data): bool
    {
        $user = $request->user();
        $this->cart->authorize($user);
        $key = $data['type'] === 'package_purchase' ? 'package_id' : 'product_id';
        if ($key === 'package_id') {
            Package::where('is_active', true)->findOrFail($data[$key]);
        } else {
            Product::findOrFail($data[$key]);
        }
        $attributes = ['user_id' => $user->id, $key => $data[$key]];

        return DB::transaction(function () use ($user, $attributes, $data): bool {
            User::whereKey($user->id)->lockForUpdate()->firstOrFail();
            $favorite = array_key_exists('favorite', $data) ? (bool) $data['favorite'] : ! Favorite::where($attributes)->exists();
            if ($favorite) {
                Favorite::firstOrCreate($attributes);
            } else {
                Favorite::where($attributes)->delete();
            }

            return $favorite;
        });
    }

    public function complete(Request $request): ?RedirectResponse
    {
        $intent = $request->session()->pull('shopping.intent');
        if (! is_array($intent)) {
            return null;
        }
        $locale = $intent['locale'];
        try {
            if ($intent['action'] === 'favorites') {
                $this->favorite($request, [...$intent, 'favorite' => $intent['favorite'] ?? true]);
            } else {
                $this->cart->add($request->user(), $intent);
            }
        } catch (ValidationException|ModelNotFoundException|AuthorizationException) {
            return redirect()->route('store.cart', ['locale' => $locale])->withErrors(['items' => __('commerce.actionUnavailable')]);
        }

        return redirect()->intended(route($intent['action'] === 'favorites' ? 'store.favorites' : 'store.cart', ['locale' => $locale]));
    }
}
