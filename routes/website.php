<?php

declare(strict_types=1);

use App\Http\Controllers\WebsiteController;
use App\Http\Controllers\WebsiteSessionController;
use App\Http\Middleware\HandleInertiaRequests;
use App\Http\Middleware\SetLocale;
use App\Http\Middleware\SetWebsiteLocale;
use Illuminate\Foundation\Http\Middleware\PreventRequestForgery;
use Illuminate\Session\Middleware\StartSession;
use Illuminate\Support\Facades\Route;
use Illuminate\View\Middleware\ShareErrorsFromSession;

Route::get('/website/session', WebsiteSessionController::class)
    ->withoutMiddleware([HandleInertiaRequests::class, SetLocale::class])
    ->name('website.session');

Route::withoutMiddleware([HandleInertiaRequests::class, SetLocale::class])
    ->group(function (): void {
        Route::get('/', [WebsiteController::class, 'redirectHome'])->name('home');
        Route::get('/catalog', [WebsiteController::class, 'redirectCatalog'])->name('website.catalog.entry');
        Route::get('/shop', [WebsiteController::class, 'redirectCatalog'])->name('website.shop.entry');
    });

Route::withoutMiddleware([HandleInertiaRequests::class, SetLocale::class, StartSession::class, ShareErrorsFromSession::class, PreventRequestForgery::class])
    ->group(function (): void {
        Route::get('/sitemap.xml', [WebsiteController::class, 'sitemap'])->name('website.sitemap');
        Route::get('/robots.txt', [WebsiteController::class, 'robots'])->name('website.robots');
        Route::get('/wp-content/uploads/{path}', [WebsiteController::class, 'legacyMedia'])->where('path', '.*');

        foreach (array_keys(config('website.redirects')) as $path) {
            if ($path !== 'shop') {
                Route::get('/'.$path, [WebsiteController::class, 'legacy']);
            }
            if (! in_array($path, ['about', 'team', 'self-care', 'parfume', 'blog', 'contacts'], true)) {
                Route::get('/{locale}/'.$path, [WebsiteController::class, 'legacy'])->where('locale', 'uz|ru|kk');
            }
        }

        Route::prefix('{locale}')->where(['locale' => 'uz|ru|kk'])->middleware(SetWebsiteLocale::class)->name('website.')->group(function (): void {
            Route::get('/', [WebsiteController::class, 'home'])->name('home');
            Route::get('/catalog', [WebsiteController::class, 'catalog'])->name('catalog');
            Route::get('/catalog/{type}', [WebsiteController::class, 'catalog'])->where('type', 'perfumery|cosmetics')->name('category');
            Route::get('/products/{slug}', [WebsiteController::class, 'product'])->name('product');
            Route::get('/blog/{slug}', [WebsiteController::class, 'article'])->name('article');
            Route::get('/{page}', [WebsiteController::class, 'page'])->where('page', 'about|team|parfume|self-care|blog|contacts')->name('page');
            Route::get('/{path}', [WebsiteController::class, 'notFound'])->where('path', '.*')->name('not-found');
        });
    });
