<?php

use App\Http\Controllers\Api\PaymeMerchantController;
use Illuminate\Support\Facades\Route;

Route::post('/payme/merchant', PaymeMerchantController::class)
    ->name('api.payme.merchant');
