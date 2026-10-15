<?php

declare(strict_types=1);

use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\ImpersonationController;
use App\Http\Controllers\Admin\OfficeMaintenanceSettingsController;
use App\Http\Controllers\Admin\PaymentSettingsController;
use App\Http\Controllers\Admin\ProductController;
use Illuminate\Support\Facades\Route;

Route::middleware([
    'auth',
    'not-banned',
    'admin',
])
    ->prefix('office/admin')
    ->name('admin.')
    ->group(function (): void {
        Route::resource('products', ProductController::class)->except('show');

        Route::get(
            '/settings/payments',
            [PaymentSettingsController::class, 'index'],
        )->name('settings.payments');

        Route::patch(
            '/settings/payments',
            [PaymentSettingsController::class, 'update'],
        )->name('settings.payments.update');

        Route::get(
            '/settings/maintenance',
            [OfficeMaintenanceSettingsController::class, 'index'],
        )->name('settings.maintenance');

        Route::patch(
            '/settings/maintenance',
            [OfficeMaintenanceSettingsController::class, 'update'],
        )->name('settings.maintenance.update');

        Route::get(
            '/users',
            [AdminUserController::class, 'index'],
        )->name('users.index');

        Route::patch(
            '/users/{user:public_id}',
            [AdminUserController::class, 'update'],
        )->name('users.update');

        Route::post(
            '/users/{user:public_id}/ban',
            [AdminUserController::class, 'ban'],
        )->name('users.ban');

        Route::delete(
            '/users/{user:public_id}/ban',
            [AdminUserController::class, 'unban'],
        )->name('users.unban');

        Route::post(
            '/users/{user:public_id}/impersonate',
            [ImpersonationController::class, 'store'],
        )->name('users.impersonate');
    });

/*
|--------------------------------------------------------------------------
| Leave impersonation
|--------------------------------------------------------------------------
|
| Здесь НЕЛЬЗЯ использовать admin middleware:
| текущий authenticated user во время impersonation — обычный партнёр.
|
*/

Route::middleware('auth')
    ->post(
        '/impersonation/leave',
        [ImpersonationController::class, 'destroy'],
    )
    ->name('impersonation.leave');
