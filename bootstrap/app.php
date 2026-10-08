<?php

use App\Http\Middleware\EnsureAdmin;
use App\Http\Middleware\EnsureOfficeIsAvailable;
use App\Http\Middleware\EnsureUserIsNotBanned;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SetLocale;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;

return Application::configure(
    basePath: dirname(__DIR__),
)
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
        then: function (): void {
            Route::middleware('web')
                ->group(
                    base_path(
                        'routes/admin.php',
                    ),
                );
        },
    )
    ->withMiddleware(
        function (Middleware $middleware): void {
            $middleware->alias([
                'admin' => EnsureAdmin::class,

                'office-available' => EnsureOfficeIsAvailable::class,

                'not-banned' => EnsureUserIsNotBanned::class,
            ]);
        },
    )
    ->withMiddleware(function (
        Middleware $middleware,
    ): void {
        $middleware->web(
            append: [
                SetLocale::class,
                HandleInertiaRequests::class,
            ],
        );

        $middleware->redirectGuestsTo(
            fn (Request $request) => route('login'),
        );

        $middleware->redirectUsersTo(
            fn (Request $request) => route('office'),
        );
    })
    ->withExceptions(function (
        Exceptions $exceptions,
    ): void {
        //
    })
    ->create();
