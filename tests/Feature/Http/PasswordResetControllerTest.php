<?php

declare(strict_types=1);

namespace Tests\Feature\Http;

use App\Enums\TelegramVerificationPurpose;
use App\Models\TelegramVerification;
use App\Models\User;
use App\Services\Auth\TelegramVerificationService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class PasswordResetControllerTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['inertia.ssr.enabled' => false, 'services.telegram.bot_username' => 'test_bot', 'services.telegram.bot_token' => 'test-token']);
    }

    public function test_linked_account_gets_code_directly_and_can_reset_password_only_after_otp(): void
    {
        $this->freezeTime();
        Http::preventStrayRequests();
        Http::fake(['https://api.telegram.org/bottest-token/sendMessage' => Http::response(['ok' => true])]);
        $user = User::factory()->create(['phone' => '+998901234567', 'telegram_user_id' => 123]);
        $oldRemember = $user->remember_token;
        $this->post('/forgot-password', ['phone' => $user->phone])->assertRedirect('/forgot-password');
        $pending = session('password.recovery');
        preg_match('/(?<!\d)\d{6}(?!\d)/', Http::recorded()->last()[0]['text'], $code);

        $this->post('/reset-password', ['password' => 'new-password', 'password_confirmation' => 'new-password'])->assertSessionHasErrors('code');
        $this->assertTrue(Hash::check('password', $user->fresh()->password));
        $this->post('/forgot-password/verify', ['code' => $code[0]])->assertRedirect('/forgot-password');
        $this->get('/forgot-password')->assertInertia(fn (Assert $page) => $page->where('verification.verified', true));
        $this->post('/reset-password', ['password' => 'new-password', 'password_confirmation' => 'different'])->assertSessionHasErrors('password');
        $this->post('/reset-password', ['password' => 'new-password', 'password_confirmation' => 'new-password'])->assertRedirect('/login');
        $this->assertTrue(Hash::check('new-password', $user->fresh()->password));
        $this->assertNotSame($oldRemember, $user->fresh()->remember_token);
        $this->assertNotNull(TelegramVerification::findOrFail($pending['id'])->consumed_at);
        $this->assertNull(session('password.recovery'));
        $this->assertGuest();
        Http::assertSent(fn ($request): bool => $request['chat_id'] === 123);
        $this->post('/reset-password', ['password' => 'another-password', 'password_confirmation' => 'another-password'])->assertNotFound();
    }

    public function test_unlinked_account_requires_own_contact_before_code_and_links_telegram_after_password_reset(): void
    {
        Http::preventStrayRequests();
        Http::fake(['https://api.telegram.org/bottest-token/sendMessage' => Http::response(['ok' => true])]);
        $user = User::factory()->create(['phone' => '+998901234567']);
        $this->post('/forgot-password', ['phone' => $user->phone])->assertRedirect('/forgot-password');
        $this->get('/forgot-password')->assertInertia(fn (Assert $page) => $page->where('verification.contactConfirmed', false));
        Http::assertNothingSent();
        $service = app(TelegramVerificationService::class);
        $service->bind(session('password.recovery.token'), 123);
        $service->confirmContact(123, $user->phone, 'partner');
        $this->assertNull($user->fresh()->telegram_user_id);
        preg_match('/(?<!\d)\d{6}(?!\d)/', Http::recorded()->last()[0]['text'], $code);
        $this->post('/forgot-password/verify', ['code' => $code[0]])->assertRedirect('/forgot-password');
        $this->post('/reset-password', ['password' => 'new-password', 'password_confirmation' => 'new-password'])->assertRedirect('/login');
        $this->assertSame(123, $user->fresh()->telegram_user_id);
        $this->assertSame('partner', $user->fresh()->telegram_username);
        $this->assertTrue(Hash::check('new-password', $user->fresh()->password));
    }

    public function test_reset_updates_only_the_chosen_legacy_branch_after_phone_lookup(): void
    {
        Http::preventStrayRequests();
        Http::fake(['https://api.telegram.org/bottest-token/sendMessage' => Http::response(['ok' => true])]);
        $uz = User::factory()->create(['phone' => '+998901234567', 'telegram_user_id' => 123]);
        $kz = User::factory()->create(['phone' => $uz->phone, 'market' => 'KZ', 'telegram_user_id' => 456]);

        $this->post('/forgot-password', ['phone' => $uz->phone, 'market' => 'KZ'])->assertRedirect('/forgot-password');
        $this->get('/forgot-password')->assertInertia(fn (Assert $page) => $page->where('verification', null)
            ->where('branchSelection.phone', $uz->phone)->where('branchSelection.markets', ['UZ', 'KZ']));
        $this->assertDatabaseCount('telegram_verifications', 0);
        Http::assertNothingSent();
        $this->post('/forgot-password/branch', ['market' => 'KZ'])->assertRedirect('/forgot-password');
        $verification = TelegramVerification::findOrFail(session('password.recovery.id'));
        $this->assertSame($kz->id, $verification->user_id);
        $this->assertNull(session('password.recovery_branch'));
        preg_match('/(?<!\d)\d{6}(?!\d)/', Http::recorded()->last()[0]['text'], $code);
        $this->post('/forgot-password/verify', ['code' => $code[0]])->assertRedirect('/forgot-password');
        $this->post('/reset-password', ['password' => 'new-password', 'password_confirmation' => 'new-password'])->assertRedirect('/login');
        $this->assertTrue(Hash::check('password', $uz->fresh()->password));
        $this->assertTrue(Hash::check('new-password', $kz->fresh()->password));
        Http::assertSent(fn ($request): bool => $request['chat_id'] === 456);
    }

    #[TestWith(['UZ'])]
    #[TestWith(['KZ'])]
    public function test_single_market_phone_continues_without_branch_selection(string $market): void
    {
        Http::preventStrayRequests();
        $user = User::factory()->create(['market' => $market]);

        $this->post('/forgot-password', ['phone' => $user->phone])->assertRedirect('/forgot-password');

        $this->get('/forgot-password')->assertInertia(fn (Assert $page) => $page->where('branchSelection', null)
            ->where('verification.contactConfirmed', false));
        $this->assertSame($user->id, TelegramVerification::findOrFail(session('password.recovery.id'))->user_id);
        Http::assertNothingSent();
    }

    public function test_branch_selection_requires_a_current_phone_lookup_and_rejects_expired_selection(): void
    {
        $this->freezeTime();
        Http::preventStrayRequests();
        $this->post('/forgot-password/branch', ['market' => 'KZ'])->assertRedirect('/forgot-password')->assertSessionHasErrors('phone');
        $uz = User::factory()->create();
        User::factory()->create(['phone' => $uz->phone, 'market' => 'KZ']);
        $this->post('/forgot-password', ['phone' => $uz->phone])->assertRedirect('/forgot-password');
        $this->travel(5)->minutes();

        $this->post('/forgot-password/branch', ['market' => 'KZ'])->assertRedirect('/forgot-password')->assertSessionHasErrors('phone');

        $this->assertNull(session('password.recovery_branch'));
        $this->assertDatabaseCount('telegram_verifications', 0);
        Http::assertNothingSent();
    }

    public function test_canceling_branch_selection_returns_to_phone_entry(): void
    {
        $uz = User::factory()->create();
        User::factory()->create(['phone' => $uz->phone, 'market' => 'KZ']);
        $this->post('/forgot-password', ['phone' => $uz->phone])->assertRedirect('/forgot-password');

        $this->delete('/forgot-password')->assertRedirect('/forgot-password');

        $this->get('/forgot-password')->assertInertia(fn (Assert $page) => $page->where('verification', null)->where('branchSelection', null));
        $this->assertNull(session('password.recovery_branch'));
    }

    public function test_blocked_legacy_branch_cannot_receive_recovery_code(): void
    {
        Http::preventStrayRequests();
        $uz = User::factory()->create();
        User::factory()->create(['phone' => $uz->phone, 'market' => 'KZ', 'status' => 'blocked']);
        $this->post('/forgot-password', ['phone' => $uz->phone])->assertRedirect('/forgot-password');

        $this->post('/forgot-password/branch', ['market' => 'KZ'])->assertSessionHasErrors('phone');

        $this->assertDatabaseCount('telegram_verifications', 0);
        Http::assertNothingSent();
    }

    #[TestWith(['expired'])]
    #[TestWith(['blocked'])]
    #[TestWith(['banned'])]
    #[TestWith(['deleted'])]
    #[TestWith(['revoked'])]
    public function test_unavailable_grant_or_account_never_changes_password(string $condition): void
    {
        $this->freezeTime();
        $user = User::factory()->create();
        $verification = TelegramVerification::factory()->for($user)->create(['purpose' => TelegramVerificationPurpose::PasswordReset,
            'phone' => $user->phone, 'telegram_user_id' => 123, 'contact_verified_at' => now(), 'verified_at' => now(), 'token_hash' => hash('sha256', 'token')]);
        if ($condition === 'expired') {
            $this->travel(15)->minutes();
        } elseif ($condition === 'blocked') {
            $user->update(['status' => 'blocked']);
        } elseif ($condition === 'banned') {
            $user->forceFill(['banned_at' => now()])->save();
        } elseif ($condition === 'deleted') {
            $user->delete();
        } elseif ($condition === 'revoked') {
            $verification->update(['revoked_at' => now()]);
        }
        $response = $this->withSession(['password.recovery' => ['id' => $verification->id, 'token' => 'token']])
            ->post('/reset-password', ['password' => 'new-password', 'password_confirmation' => 'new-password']);
        if ($condition === 'revoked') {
            $response->assertNotFound();
        } else {
            $response->assertSessionHasErrors('code');
        }
        $this->assertSame($user->password, User::withTrashed()->findOrFail($user->id)->password);
    }

    public function test_refresh_preserves_expired_code_and_resend_is_rejected_before_expiry(): void
    {
        $this->freezeTime();
        Http::preventStrayRequests();
        Http::fake(['https://api.telegram.org/bottest-token/sendMessage' => Http::response(['ok' => true])]);
        $user = User::factory()->create(['telegram_user_id' => 123]);
        $this->post('/forgot-password', ['phone' => $user->phone])->assertRedirect('/forgot-password');
        $pendingId = session('password.recovery.id');
        $originalExpiry = TelegramVerification::findOrFail($pendingId)->otp_expires_at->toISOString();
        $this->post('/forgot-password/resend')->assertSessionHasErrors('code');
        $this->get('/forgot-password')->assertInertia(fn (Assert $page) => $page->where('verification.otpExpiresAt', $originalExpiry));
        $this->travel(15)->minutes();
        $this->get('/forgot-password')->assertInertia(fn (Assert $page) => $page->where('verification.id', $pendingId));
        $this->post('/forgot-password/resend')->assertRedirect('/forgot-password');
        $this->assertSame(now()->addMinutes(15)->timestamp, TelegramVerification::findOrFail($pendingId)->otp_expires_at->timestamp);
        Http::assertSentCount(2);
    }

    public function test_new_recovery_request_cannot_bypass_existing_code_cooldown(): void
    {
        Http::preventStrayRequests();
        Http::fake(['https://api.telegram.org/bottest-token/sendMessage' => Http::response(['ok' => true])]);
        $user = User::factory()->create(['telegram_user_id' => 123]);
        $this->post('/forgot-password', ['phone' => $user->phone])->assertRedirect('/forgot-password');
        $id = session('password.recovery.id');
        $this->post('/forgot-password', ['phone' => $user->phone])->assertSessionHasErrors('code');
        $this->assertSame($id, session('password.recovery.id'));
        Http::assertSentCount(1);
    }
}
