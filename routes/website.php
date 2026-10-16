<?php

declare(strict_types=1);

use App\Http\Controllers\StorefrontController;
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
    ->prefix('{locale}')->where(['locale' => 'uz|ru|kk'])->middleware(SetWebsiteLocale::class)->name('store.')->group(function (): void {
        Route::get('/shopping/intent', [StorefrontController::class, 'intent'])->name('intent');
        Route::middleware(['auth', 'not-banned', 'office-available'])->group(function (): void {
            Route::get('/cart', [StorefrontController::class, 'cart'])->name('cart');
            Route::post('/cart', [StorefrontController::class, 'add'])->name('cart.add');
            Route::patch('/cart/{item}', [StorefrontController::class, 'updateCart'])->name('cart.update');
            Route::get('/favorites', [StorefrontController::class, 'favorites'])->name('favorites');
            Route::post('/favorites', [StorefrontController::class, 'favorite'])->name('favorites.store');
            Route::get('/checkout', [StorefrontController::class, 'checkout'])->name('checkout');
            Route::post('/checkout', [StorefrontController::class, 'store'])->name('checkout.store');
            Route::get('/orders/{order}/confirmation', [StorefrontController::class, 'confirmation'])->name('confirmation');
            Route::get('/packages/{package:slug}/upgrade', [StorefrontController::class, 'upgrades'])->name('upgrades');
        });
    });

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
            if (! in_array($path, ['about', 'team', 'self-care', 'parfume', 'blog', 'contacts', 'cart', 'checkout', 'favorites'], true)) {
                Route::get('/{locale}/'.$path, [WebsiteController::class, 'legacy'])->where('locale', 'uz|ru|kk');
            }
        }

        Route::prefix('{locale}')->where(['locale' => 'uz|ru|kk'])->middleware(SetWebsiteLocale::class)->name('website.')->group(function (): void {
            Route::get('/', [WebsiteController::class, 'home'])->name('home');
            Route::get('/catalog', [WebsiteController::class, 'catalog'])->name('catalog');
            Route::get('/catalog/{type}', [WebsiteController::class, 'catalog'])->where('type', 'perfumery|cosmetics|packages')->name('category');
            Route::get('/products/{slug}', [WebsiteController::class, 'product'])->name('product');
            Route::get('/packages/{package:slug}', [StorefrontController::class, 'package'])->name('package');
            Route::get('/blog/{slug}', [WebsiteController::class, 'article'])->name('article');
            Route::get('/{page}', [WebsiteController::class, 'page'])->where('page', 'about|team|parfume|self-care|blog|contacts')->name('page');
            Route::get('/{path}', [WebsiteController::class, 'notFound'])->where('path', '.*')->name('not-found');
        });
    });
