<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Enums\TelegramVerificationPurpose;
use App\Http\Controllers\Controller;
use App\Services\Auth\TelegramVerificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

final class TelegramLinkController extends Controller
{
    private const SESSION_KEY = 'telegram.link';

    public function create(Request $request, TelegramVerificationService $verifications): Response|RedirectResponse
    {
        if ($request->user()->refresh()->telegram_user_id !== null) {
            $request->session()->forget(self::SESSION_KEY);

            return redirect()->intended(route('office', absolute: false));
        }
        $pending = $request->session()->get(self::SESSION_KEY);
        $verification = $verifications->fromSession($pending, TelegramVerificationPurpose::TelegramLink);
        if ($verification?->user_id !== $request->user()->id || ! $verification->expires_at->isFuture()) {
            $verification = null;
        }

        return Inertia::render('auth/link-telegram', [
            'verification' => $verification ? $verifications->state($verification, $pending['token']) : null,
        ]);
    }

    public function store(Request $request, TelegramVerificationService $verifications): RedirectResponse
    {
        if ($request->user()->refresh()->telegram_user_id !== null) {
            return redirect()->intended(route('office', absolute: false));
        }
        try {
            $issued = $verifications->issue(TelegramVerificationPurpose::TelegramLink, $request->user()->phone, app()->getLocale(), $request->user());
        } catch (RuntimeException) {
            throw ValidationException::withMessages(['code' => __('messages.telegramUnavailable')]);
        }
        $request->session()->put(self::SESSION_KEY, $issued->sessionState());

        return redirect()->route('telegram.link');
    }

    public function destroy(Request $request, TelegramVerificationService $verifications): RedirectResponse
    {
        $verification = $verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::TelegramLink);
        if ($verification?->user_id === $request->user()->id) {
            $verifications->revoke($verification);
        }
        $request->session()->forget(self::SESSION_KEY);

        return redirect()->intended(route('office', absolute: false));
    }
}
