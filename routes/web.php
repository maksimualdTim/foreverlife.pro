<?php

use App\Http\Controllers\Api\LedgerTransactionController;
use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Auth\PasswordResetController;
use App\Http\Controllers\Auth\RegistrationController;
use App\Http\Controllers\Auth\SponsorController;
use App\Http\Controllers\Auth\TelegramLinkController;
use App\Http\Controllers\LocaleController;
use App\Http\Controllers\MaintenanceController;
use App\Http\Controllers\Office\BalanceController;
use App\Http\Controllers\Office\NotificationController;
use App\Http\Controllers\Office\PaymeTopUpController;
use App\Http\Controllers\Office\PersonalPartnersController;
use App\Http\Controllers\Office\SettingsController;
use App\Http\Controllers\Office\StatusController;
use App\Http\Controllers\Office\TransferController;
use App\Http\Controllers\Office\TreeController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

require __DIR__.'/website.php';

Route::get('/maintenance', [MaintenanceController::class, 'show'])
    ->name('maintenance');

Route::post(
    '/locale',
    LocaleController::class,
)->name('locale.update');

Route::middleware('guest')
    ->group(function (): void {
        Route::get(
            '/login',
            [
                LoginController::class,
                'create',
            ],
        )->name('login');

        Route::post(
            '/login',
            [
                LoginController::class,
                'store',
            ],
        )->middleware('throttle:auth-flows')->name('login.store');

        Route::get(
            '/login/branch',
            [
                LoginController::class,
                'branch',
            ],
        )->name('login.branch');

        Route::post(
            '/login/branch',
            [
                LoginController::class,
                'selectBranch',
            ],
        )->name('login.branch.store');

        Route::get(
            '/register',
            [
                RegistrationController::class,
                'create',
            ],
        )->name('register');

        Route::post(
            '/register',
            [
                RegistrationController::class,
                'store',
            ],
        )->name(
            'register.store',
        )->middleware('throttle:auth-flows');

        Route::get(
            '/register/sponsors',
            [
                SponsorController::class,
                'index',
            ],
        )->name(
            'register.sponsors',
        );

        Route::post('/register/verify', [RegistrationController::class, 'verify'])->middleware('throttle:auth-flows')->name('register.verify');
        Route::post('/register/resend', [RegistrationController::class, 'resend'])->middleware('throttle:auth-flows')->name('register.resend');
        Route::post('/register/edit', [RegistrationController::class, 'edit'])->name('register.edit');

        Route::get('/forgot-password', [PasswordResetController::class, 'create'])->name('password.request');
        Route::post('/forgot-password', [PasswordResetController::class, 'store'])->middleware('throttle:auth-flows')->name('password.email');
        Route::post('/forgot-password/branch', [PasswordResetController::class, 'selectBranch'])->middleware('throttle:auth-flows')->name('password.branch');
        Route::post('/forgot-password/verify', [PasswordResetController::class, 'verify'])->middleware('throttle:auth-flows')->name('password.verify');
        Route::post('/forgot-password/resend', [PasswordResetController::class, 'resend'])->middleware('throttle:auth-flows')->name('password.resend');
        Route::delete('/forgot-password', [PasswordResetController::class, 'destroy'])->name('password.cancel');
        Route::post('/reset-password', [PasswordResetController::class, 'update'])->middleware('throttle:auth-flows')->name('password.update');
    });

Route::middleware(['auth', 'not-banned'])->group(function (): void {
    Route::get('/telegram/link', [TelegramLinkController::class, 'create'])->name('telegram.link');
    Route::post('/telegram/link', [TelegramLinkController::class, 'store'])->middleware('throttle:auth-flows')->name('telegram.link.store');
    Route::delete('/telegram/link', [TelegramLinkController::class, 'destroy'])->name('telegram.link.skip');
});

Route::delete(
    '/logout',
    [LoginController::class, 'destroy'],
)
    ->middleware(['auth', 'not-banned'])
    ->name('logout');

Route::middleware(['auth', 'not-banned', 'office-available'])->group(function () {
    Route::get('/office', function () {
        return Inertia::render(
            'office/index',
        );
    })->name('office');

    Route::prefix('office/balance')
        ->name('office.balance.')
        ->group(function (): void {
            Route::get(
                '/top-ups/quote',
                [PaymeTopUpController::class, 'quote'],
            )
                ->middleware('throttle:60,1')
                ->name('top-ups.quote');

            Route::post(
                '/top-ups',
                [PaymeTopUpController::class, 'store'],
            )
                ->middleware('throttle:10,1')
                ->name('top-ups.store');

            Route::get(
                '/recipients',
                [
                    TransferController::class,
                    'recipients',
                ],
            )
                ->middleware(
                    'throttle:60,1',
                )
                ->name('recipients');

            Route::post(
                '/transfers',
                [
                    TransferController::class,
                    'store',
                ],
            )
                ->middleware(
                    'throttle:10,1',
                )
                ->name('transfers.store');
        });

    Route::prefix('office/notifications')
        ->name('office.notifications.')
        ->group(function () {
            Route::get(
                '/',
                [
                    NotificationController::class,
                    'index',
                ],
            )->name('index');

            Route::get(
                '/unread-count',
                [
                    NotificationController::class,
                    'unreadCount',
                ],
            )->name('unread-count');

            Route::post(
                '/read-all',
                [
                    NotificationController::class,
                    'markAllAsRead',
                ],
            )->name('read-all');

            Route::patch(
                '/{notification}/read',
                [
                    NotificationController::class,
                    'markAsRead',
                ],
            )->name('read');
        });
    Route::get(
        '/office/tree',
        [
            TreeController::class,
            'index',
        ],
    )->name('office.tree');

    Route::get(
        '/office/tree/subtree',
        [
            TreeController::class,
            'subtree',
        ],
    )->name(
        'office.tree.subtree',
    );

    Route::get(
        '/office/tree/search',
        [
            TreeController::class,
            'search',
        ],
    )->name(
        'office.tree.search',
    );

    Route::get(
        '/office/status',
        [
            StatusController::class,
            'index',
        ],
    )->name(
        'office.status',
    );

    Route::get(
        '/office/partners',
        [
            PersonalPartnersController::class,
            'page',
        ],
    )->name(
        'office.partners',
    );

    Route::get(
        '/office/partners/data',
        [
            PersonalPartnersController::class,
            'index',
        ],
    )->name(
        'office.partners.data',
    );

    Route::get(
        '/office/settings',
        [
            SettingsController::class,
            'index',
        ],
    )->name(
        'office.settings',
    );

    Route::patch(
        '/office/settings/password',
        [
            SettingsController::class,
            'updatePassword',
        ],
    )
        ->middleware(
            'throttle:5,1',
        )
        ->name(
            'office.settings.password',
        );

    Route::get(
        '/office/balance',
        BalanceController::class,
    )->name('office.balance');
    Route::get(
        '/api/v1/ledger/transactions',
        [
            LedgerTransactionController::class,
            'index',
        ],
    )->name('api.ledger.transactions.index');
});
