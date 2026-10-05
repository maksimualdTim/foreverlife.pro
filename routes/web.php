<?php

use App\Http\Controllers\Auth\LoginController;
use App\Http\Controllers\Office\NotificationController;
use App\Http\Controllers\Office\PersonalPartnersController;
use App\Http\Controllers\Office\SettingsController;
use App\Http\Controllers\Office\StatusController;
use App\Http\Controllers\Office\TreeController;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::middleware('guest')->group(function () {
    Route::get(
        '/login',
        [LoginController::class, 'create'],
    )->name('login');

    Route::post(
        '/login',
        [LoginController::class, 'store'],
    )
        ->middleware('throttle:6,1')
        ->name('login.store');
});

Route::middleware('auth')->group(function () {
    Route::get('/office', function () {
        return Inertia::render(
            'office/index',
        );
    })->name('office');

    Route::delete(
        '/logout',
        [LoginController::class, 'destroy'],
    )->name('logout');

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
});
