<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Illuminate\Validation\Rule;

final class LocaleController extends Controller
{
    public function __invoke(
        Request $request,
    ): RedirectResponse {
        $validated =
            $request->validate([
                'locale' => [
                    'required',
                    'string',
                    Rule::in([
                        'ru',
                        'uz',
                        'kk',
                    ]),
                ],
            ]);

        $locale =
            $validated[
                'locale'
            ];

        $request
            ->session()
            ->put(
                'locale',
                $locale,
            );

        App::setLocale(
            $locale,
        );

        return back()->withCookie(cookie('locale', $locale, 60 * 24 * 365));
    }
}
