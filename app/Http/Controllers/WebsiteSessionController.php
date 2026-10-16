<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Models\CartItem;
use App\Models\Favorite;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

final class WebsiteSessionController extends Controller
{
    public function __invoke(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'authenticated' => $user !== null,
            'region' => $user === null ? null : ($user->shoppingMarket() === 'KZ' ? 'kk' : 'uz'),
            'favorites' => $user === null ? [] : Favorite::where('user_id', $user->id)->get(['product_id', 'package_id'])->map(fn (Favorite $favorite): string => $favorite->product_id === null ? 'package:'.$favorite->package_id : 'product:'.$favorite->product_id)->all(),
            'cart_count' => $user === null ? 0 : (int) CartItem::where('user_id', $user->id)->sum('quantity'),
            'name' => $user ? trim($user->first_name.' '.$user->last_name) : null,
        ])->withHeaders([
            'Cache-Control' => 'private, no-store, max-age=0',
            'Vary' => 'Cookie',
            'X-Robots-Tag' => 'noindex',
        ]);
    }
}
