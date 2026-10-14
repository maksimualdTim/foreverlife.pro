<?php

declare(strict_types=1);

namespace App\Http\Controllers\Auth;

use App\Enums\TelegramVerificationPurpose;
use App\Enums\UserStatus;
use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\PasswordRecoveryRequest;
use App\Models\TelegramVerification;
use App\Models\User;
use App\Services\Auth\TelegramVerificationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rules\Password;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;
use RuntimeException;

final class PasswordResetController extends Controller
{
    private const SESSION_KEY = 'password.recovery';

    private const BRANCH_SESSION_KEY = 'password.recovery_branch';

    public function create(Request $request, TelegramVerificationService $verifications): Response
    {
        $pending = $request->session()->get(self::SESSION_KEY);
        $verification = $verifications->fromSession($pending, TelegramVerificationPurpose::PasswordReset);
        $branch = $this->pendingBranch($request);

        return Inertia::render('auth/reset-password', [
            'verification' => $verification ? $verifications->state($verification, $pending['token']) : null,
            'branchSelection' => $branch ? ['phone' => $branch['phone'], 'markets' => array_keys($branch['accounts'])] : null,
        ]);
    }

    public function store(PasswordRecoveryRequest $request, TelegramVerificationService $verifications): RedirectResponse
    {
        $users = User::query()->where('phone', $request->validated('phone'))->orderByDesc('market')->get();
        if ($users->isEmpty()) {
            throw ValidationException::withMessages(['phone' => __('messages.accountRecoveryUnavailable')]);
        }

        if ($users->count() > 1) {
            $verifications->revoke($verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::PasswordReset));
            $request->session()->forget(self::SESSION_KEY);
            $request->session()->regenerate();
            $request->session()->put(self::BRANCH_SESSION_KEY, [
                'phone' => $request->validated('phone'),
                'accounts' => $users->pluck('id', 'market')->all(),
                'expires_at' => now()->addMinutes(5)->timestamp,
            ]);

            return redirect()->route('password.request');
        }

        return $this->beginRecovery($request, $verifications, $users->first());
    }

    public function selectBranch(Request $request, TelegramVerificationService $verifications): RedirectResponse
    {
        $data = $request->validate(['market' => ['required', 'string', 'in:UZ,KZ']]);
        $pending = $this->pendingBranch($request);
        if ($pending === null) {
            return redirect()->route('password.request')->withErrors(['phone' => __('messages.verificationExpired')]);
        }
        $user = User::query()->whereKey($pending['accounts'][$data['market']] ?? null)->where('phone', $pending['phone'])->where('market', $data['market'])->first();
        if ($user === null) {
            throw ValidationException::withMessages(['market' => __('messages.accountRecoveryUnavailable')]);
        }

        return $this->beginRecovery($request, $verifications, $user);
    }

    public function verify(Request $request, TelegramVerificationService $verifications): RedirectResponse
    {
        $data = $request->validate(['code' => ['required', 'string', 'regex:/^\d{6}$/']]);
        $verification = $verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::PasswordReset);
        abort_if($verification === null, 404);
        $verifications->verify($verification, $data['code']);
        $request->session()->regenerate();

        return redirect()->route('password.request');
    }

    public function update(Request $request, TelegramVerificationService $verifications): RedirectResponse
    {
        $data = $request->validate(['password' => ['required', 'string', 'confirmed', Password::min(8), 'max:128']]);
        $verification = $verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::PasswordReset);
        abort_if($verification === null, 404);
        $verifications->consume($verification, function (TelegramVerification $verified) use ($data, $verifications): void {
            $user = $verifications->eligibleUser($verified);
            $user->forceFill(['password' => $data['password'], 'remember_token' => Str::random(60),
                'telegram_user_id' => $verified->telegram_user_id, 'telegram_username' => $verified->telegram_username,
                'telegram_locale' => $verified->locale, 'phone_verified_at' => $verified->contact_verified_at])->save();
            if (config('session.driver') === 'database') {
                DB::table(config('session.table', 'sessions'))->where('user_id', $user->id)->delete();
            }
            TelegramVerification::query()->where('user_id', $user->id)->whereKeyNot($verified->id)
                ->whereNull('consumed_at')->update(['revoked_at' => now(), 'otp_hash' => null]);
        });
        $request->session()->forget([self::SESSION_KEY, self::BRANCH_SESSION_KEY]);
        $request->session()->regenerate();

        return redirect()->route('login')->with('passwordReset', true);
    }

    public function resend(Request $request, TelegramVerificationService $verifications): RedirectResponse
    {
        $verification = $verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::PasswordReset);
        abort_if($verification === null, 404);
        try {
            $verifications->resend($verification);
        } catch (RuntimeException) {
            throw ValidationException::withMessages(['code' => __('messages.telegramUnavailable')]);
        }

        return redirect()->route('password.request');
    }

    public function destroy(Request $request, TelegramVerificationService $verifications): RedirectResponse
    {
        $verifications->revoke($verifications->fromSession($request->session()->get(self::SESSION_KEY), TelegramVerificationPurpose::PasswordReset));
        $request->session()->forget([self::SESSION_KEY, self::BRANCH_SESSION_KEY]);

        return redirect()->route('password.request');
    }

    private function beginRecovery(Request $request, TelegramVerificationService $verifications, User $user): RedirectResponse
    {
        if ($user->status !== UserStatus::Active || $user->banned_at !== null) {
            throw ValidationException::withMessages(['phone' => __('messages.accountRecoveryUnavailable')]);
        }
        try {
            $issued = $verifications->issue(TelegramVerificationPurpose::PasswordReset, $user->phone, app()->getLocale(), $user);
        } catch (RuntimeException) {
            throw ValidationException::withMessages(['phone' => __('messages.telegramUnavailable')]);
        }
        $request->session()->regenerate();
        $request->session()->put(self::SESSION_KEY, $issued->sessionState());
        $request->session()->forget(self::BRANCH_SESSION_KEY);

        return redirect()->route('password.request');
    }

    /** @return array{phone: string, accounts: array<string, int>, expires_at: int}|null */
    private function pendingBranch(Request $request): ?array
    {
        $pending = $request->session()->get(self::BRANCH_SESSION_KEY);
        if (! is_array($pending) || ! isset($pending['phone'], $pending['accounts'], $pending['expires_at'])
            || ! is_array($pending['accounts']) || $pending['expires_at'] <= now()->timestamp) {
            $request->session()->forget(self::BRANCH_SESSION_KEY);

            return null;
        }

        return $pending;
    }
}
