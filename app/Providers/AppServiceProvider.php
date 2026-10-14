<?php

namespace App\Providers;

use Illuminate\Cache\RateLimiting\Limit;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        RateLimiter::for('auth-flows', function (Request $request): Limit {
            $route = $request->route()?->getName();
            $attempts = in_array($route, ['login.store', 'register.verify', 'password.verify'], true) ? 10 : 5;

            return Limit::perMinute($attempts)->by($route.'|'.($request->user()?->id ?? $request->ip()));
        });
    }
}
