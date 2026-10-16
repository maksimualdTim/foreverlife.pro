<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Enums\TelegramVerificationPurpose;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\RegisterRequest;
use App\Models\User;
use App\Services\Auth\IssuedTelegramVerification;
use App\Services\Auth\RegistrationService;
use App\Services\Auth\TelegramVerificationService;
use App\Services\ShoppingIntentService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Arr;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

final class RegistrationController extends Controller
{
    private const SESSION_KEY = 'registration.pending';

    public function create(Request $request, TelegramVerificationService $verifications): Response
    {
        $pending = $request->session()->get(self::SESSION_KEY);
        $verification = $verifications->fromSession($pending, TelegramVerificationPurpose::Registration);
        $draft = $request->session()->get('registration.draft', []);
        $sponsor = isset($draft['data']['sponsor_id']) ? User::query()->find($draft['data']['sponsor_id']) : null;

        return Inertia::render('auth/register', [
            'verification' => $verification ? $verifications->state($verification, $pending['token']) : null,
            'draft' => Arr::only($draft['data'] ?? [], ['first_name', 'last_name', 'phone', 'sponsor_id', 'agreement_accepted']),
            'sponsor' => $sponsor ? ['id' => $sponsor->id, 'publicId' => $sponsor->public_id, 'firstName' => $sponsor->first_name,
                'lastName' => $sponsor->last_name, 'phone' => $sponsor->phone, 'market' => $sponsor->market] : null,
            'offer' => ['version' => (string) config('registration.offer.version'), 'locale' => app()->getLocale(),
                'url' => (string) config('registration.offer.documents.'.app()->getLocale(), config('registration.offer.documents.ru'))],
        ]);
    }

    public function store(RegisterRequest $request, RegistrationService $registration, TelegramVerificationService $verifications): RedirectResponse
    {
        $data = $request->validated();
        $registration->validateDetails($data);
        $data['password'] = Hash::make($data['password']);
        unset($data['password_confirmation']);
        try {
            $issued = DB::transaction(function () use ($request, $verifications, $data): IssuedTelegramVerification {
                $verifications->revoke($verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::Registration));

                return $verifications->issue(TelegramVerificationPurpose::Registration, $data['phone'], app()->getLocale());
            });
        } catch (RuntimeException) {
            throw ValidationException::withMessages(['phone' => __('messages.telegramUnavailable')]);
        }
        $request->session()->regenerate();
        $request->session()->put(self::SESSION_KEY, $issued->sessionState());
        $request->session()->put('registration.draft', ['data' => $data, 'locale' => app()->getLocale(), 'ip' => $request->ip(), 'agent' => $request->userAgent()]);

        return redirect()->route('register');
    }

    public function verify(Request $request, TelegramVerificationService $verifications, RegistrationService $registration): RedirectResponse
    {
        $data = $request->validate(['code' => ['required', 'string', 'regex:/^\d{6}$/']]);
        $verification = $verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::Registration);
        $draft = $request->session()->get('registration.draft');
        abort_unless($verification !== null && is_array($draft), 404);
        $verifications->verify($verification, $data['code']);
        $user = $registration->register($draft['data'], $draft['locale'], $draft['ip'], $draft['agent'], $verification);
        Auth::login($user);
        $request->session()->forget([self::SESSION_KEY, 'registration.draft']);
        $request->session()->regenerate();

        return app(ShoppingIntentService::class)->complete($request) ?? redirect()->intended(route('office'));
    }

    public function resend(Request $request, TelegramVerificationService $verifications): RedirectResponse
    {
        $verification = $verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::Registration);
        abort_if($verification === null, 404);
        try {
            $verifications->resend($verification);
        } catch (RuntimeException) {
            throw ValidationException::withMessages(['code' => __('messages.telegramUnavailable')]);
        }

        return redirect()->route('register');
    }

    public function edit(Request $request, TelegramVerificationService $verifications): RedirectResponse
    {
        $verifications->revoke($verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::Registration));
        $request->session()->forget(self::SESSION_KEY);

        return redirect()->route('register');
    }
}
