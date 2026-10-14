<?php

use App\Http\Controllers\Api\PaymeMerchantController;
use App\Http\Controllers\Api\TelegramWebhookController;
use Illuminate\Support\Facades\Route;

Route::post('/payme/merchant', PaymeMerchantController::class)
    ->name('api.payme.merchant');

Route::post('/telegram/webhook', TelegramWebhookController::class)->name('api.telegram.webhook');
