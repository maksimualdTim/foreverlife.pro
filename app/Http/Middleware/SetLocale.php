<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    private const SUPPORTED_LOCALES = [
        'ru',
        'uz',
        'kk',
    ];

    public function handle(
        Request $request,
        Closure $next,
    ): Response {
        $locale = $request->session()->get('locale', $request->cookie('locale', 'ru'));

        if (
            ! in_array(
                $locale,
                self::SUPPORTED_LOCALES,
                true,
            )
        ) {
            $locale = 'ru';
        }

        App::setLocale($locale);

        return $next($request);
    }
}
