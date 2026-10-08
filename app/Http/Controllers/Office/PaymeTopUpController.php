<?php

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Http\Requests\Office\CreatePaymeTopUpRequest;
use App\Models\User;
use App\Services\Payments\InvalidPaymentPhoneException;
use App\Services\Payments\PaymeTopUpService;
use App\Services\Payments\TopUpQuoteService;
use App\Services\Payments\UnsupportedPaymentPhoneException;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Symfony\Component\HttpFoundation\Response;
use Throwable;

class PaymeTopUpController extends Controller
{
    public function quote(CreatePaymeTopUpRequest $request, TopUpQuoteService $quotes): JsonResponse
    {
        /** @var User $user */
        $user = $request->user();

        try {
            return response()->json($quotes->quote($user, (string) $request->validated('amount')));
        } catch (UnsupportedPaymentPhoneException) {
            throw ValidationException::withMessages([
                'amount' => __('messages.unsupportedTopUpCountry'),
            ]);
        } catch (InvalidPaymentPhoneException) {
            throw ValidationException::withMessages([
                'amount' => __('messages.invalidPhoneForTopUp'),
            ]);
        }
    }

    public function store(CreatePaymeTopUpRequest $request, PaymeTopUpService $payments): Response
    {
        /** @var User $user */
        $user = $request->user();

        try {
            $order = $payments->createOrder($user, (string) $request->validated('amount'));

            return Inertia::location($payments->checkoutUrl($order));
        } catch (UnsupportedPaymentPhoneException) {
            throw ValidationException::withMessages([
                'amount' => __('messages.unsupportedTopUpCountry'),
            ]);
        } catch (InvalidPaymentPhoneException) {
            throw ValidationException::withMessages([
                'amount' => __('messages.invalidPhoneForTopUp'),
            ]);
        } catch (Throwable $exception) {
            report($exception);

            throw ValidationException::withMessages([
                'amount' => __('messages.paymeUnavailable'),
            ]);
        }
    }
}
