<?php

declare(strict_types=1);

namespace Tests\Feature\Services\Auth;

use App\Enums\UserStatus;
use App\Models\User;
use App\Services\Auth\TelegramActivationService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\TestWith;
use RuntimeException;
use Tests\TestCase;

class TelegramActivationServiceTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['services.telegram.bot_username' => '@forever_test_bot']);
    }

    public function test_contact_verification_activates_only_the_matching_pending_account_once(): void
    {
        $user = User::factory()->unverified()->create(['phone' => '+998901234567']);
        $service = app(TelegramActivationService::class);
        $issued = $service->issue($user);
        $this->assertSame(UserStatus::Pending, $user->fresh()->status);
        $this->assertGreaterThan(now()->getTimestamp(), $issued->activation->fresh()->expires_at->getTimestamp(), json_encode([$issued->activation->fresh()->expires_at->toISOString(), now()->toISOString()]));
        $service->bindTelegramUser($issued->token, 12345);
        $verified = $service->verifyContact(12345, '998901234567', 'test_user');
        $this->assertSame(UserStatus::Active, $verified->status);
        $this->assertSame(12345, $verified->telegram_user_id);
        $this->assertNotNull($issued->activation->fresh()->verified_at);
        $this->expectException(RuntimeException::class);
        $service->verifyContact(12345, '998901234567', 'test_user');
    }

    public function test_resend_revokes_old_token_and_failed_issue_keeps_previous_token(): void
    {
        $user = User::factory()->unverified()->create();
        $service = app(TelegramActivationService::class);
        $old = $service->issue($user);
        $new = $service->issue($user);
        $this->assertNotNull($old->activation->fresh()->revoked_at);
        config(['services.telegram.bot_username' => '']);
        try {
            $service->issue($user);
            $this->fail('Missing configuration was accepted.');
        } catch (RuntimeException) {
            $this->assertNull($new->activation->fresh()->revoked_at);
        }
        $this->assertDatabaseCount('telegram_activations', 2);
    }

    #[TestWith(['expired'])]
    #[TestWith(['revoked'])]
    #[TestWith(['blocked'])]
    #[TestWith(['wrong_phone'])]
    #[TestWith(['already_linked'])]
    public function test_rejects_invalid_contact_verification_without_mutating_user_or_activation(string $condition): void
    {
        $this->freezeTime();
        $user = User::factory()->unverified()->create(['phone' => '+998901234567']);
        $service = app(TelegramActivationService::class);
        $issued = $service->issue($user);
        $service->bindTelegramUser($issued->token, 12345);
        if ($condition === 'expired') {
            $issued->activation->update(['expires_at' => now()]);
        } elseif ($condition === 'revoked') {
            $issued->activation->update(['revoked_at' => now()]);
        } elseif ($condition === 'blocked') {
            $user->update(['status' => 'blocked']);
        } elseif ($condition === 'already_linked') {
            User::factory()->create(['telegram_user_id' => 12345]);
        }
        try {
            $service->verifyContact(12345, $condition === 'wrong_phone' ? '+998901234568' : $user->phone, null);
            $this->fail('Invalid verification was accepted.');
        } catch (RuntimeException) {
            $this->assertNull($user->fresh()->telegram_user_id);
            $this->assertNull($issued->activation->fresh()->verified_at);
            $this->assertSame($condition === 'blocked' ? UserStatus::Blocked : UserStatus::Pending, $user->fresh()->status);
        }
    }

    public function test_bound_token_cannot_be_claimed_by_a_different_telegram_user(): void
    {
        $user = User::factory()->unverified()->create();
        $service = app(TelegramActivationService::class);
        $issued = $service->issue($user);
        $service->bindTelegramUser($issued->token, 12345);
        $service->bindTelegramUser($issued->token, 12345);
        try {
            $service->bindTelegramUser($issued->token, 54321);
            $this->fail('Token was rebound.');
        } catch (RuntimeException) {
            $this->assertSame(12345, $issued->activation->fresh()->telegram_user_id);
        }
    }
}
