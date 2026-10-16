<?php

declare(strict_types=1);

use App\Http\Controllers\Admin\AdminUserController;
use App\Http\Controllers\Admin\BonusController;
use App\Http\Controllers\Admin\GeographyController;
use App\Http\Controllers\Admin\ImpersonationController;
use App\Http\Controllers\Admin\OfficeMaintenanceSettingsController;
use App\Http\Controllers\Admin\OrderController;
use App\Http\Controllers\Admin\PackageController;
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
        Route::get('/packages/products', [PackageController::class, 'products'])->name('packages.products');
        Route::resource('packages', PackageController::class)->except('show', 'destroy');
        Route::post('/package-upgrade-rules', [PackageController::class, 'storeRule'])->name('package-rules.store');
        Route::patch('/package-upgrade-rules/{rule}', [PackageController::class, 'updateRule'])->name('package-rules.update');
        Route::get('/geography', [GeographyController::class, 'index'])->name('geography');
        Route::post('/regions', [GeographyController::class, 'storeRegion'])->name('regions.store');
        Route::patch('/regions/{region}', [GeographyController::class, 'updateRegion'])->name('regions.update');
        Route::delete('/regions/{region}', [GeographyController::class, 'deleteRegion'])->name('regions.destroy');
        Route::post('/districts', [GeographyController::class, 'storeDistrict'])->name('districts.store');
        Route::patch('/districts/{district}', [GeographyController::class, 'updateDistrict'])->name('districts.update');
        Route::delete('/districts/{district}', [GeographyController::class, 'deleteDistrict'])->name('districts.destroy');
        Route::get('/orders', [OrderController::class, 'index'])->name('orders.index');
        Route::get('/orders/{order}', [OrderController::class, 'show'])->name('orders.show');
        Route::patch('/orders/{order}', [OrderController::class, 'update'])->name('orders.update');
        Route::get('/bonuses', [BonusController::class, 'index'])->name('bonuses.index');
        Route::patch('/bonus-settings', [BonusController::class, 'update'])->name('bonuses.settings');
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
