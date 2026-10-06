<?php

declare(strict_types=1);

namespace Tests\Feature\Services\Auth;

use App\Enums\UserStatus;
use App\Models\User;
use App\Services\Auth\RegistrationService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;
use PHPUnit\Framework\Attributes\TestWith;
use RuntimeException;
use Tests\TestCase;

class RegistrationServiceTest extends TestCase
{
    use LazilyRefreshDatabase;

    #[TestWith(['UZ', 'ru'])]
    #[TestWith(['KZ', 'kk'])]
    #[TestWith(['UZ', 'uz'])]
    public function test_creates_pending_account_in_sponsor_market_with_offer_wallet_and_hashed_activation(string $market, string $locale): void
    {
        config(['services.telegram.bot_username' => 'forever_test_bot']);
        $sponsor = User::factory()->create(['market' => $market]);
        $result = app(RegistrationService::class)->register($this->data($sponsor), $locale, '127.0.0.1', 'Test browser');

        $this->assertSame($market, $result->user->market);
        $this->assertSame(UserStatus::Pending, $result->user->status);
        $this->assertTrue(Hash::check('test-password', $result->user->password));
        $this->assertDatabaseHas('user_agreements', ['user_id' => $result->user->id, 'locale' => $locale,
            'document_path' => '/documents/foreverlife_public_offer_'.$locale.'.pdf', 'ip_address' => '127.0.0.1']);
        $this->assertDatabaseHas('ledger_accounts', ['user_id' => $result->user->id, 'asset_code' => 'BALANCE']);
        $this->assertDatabaseHas('telegram_activations', ['user_id' => $result->user->id, 'token_hash' => hash('sha256', $result->activation->token)]);
        $this->assertStringContainsString('?start='.$result->activation->token, $result->activation->url);
    }

    public function test_rejects_phone_already_registered_in_another_market(): void
    {
        config(['services.telegram.bot_username' => 'forever_test_bot']);
        $sponsor = User::factory()->create(['market' => 'KZ']);
        User::factory()->create(['phone' => '+998901234567', 'market' => 'UZ']);
        try {
            app(RegistrationService::class)->register($this->data($sponsor), 'kk', null, null);
            $this->fail('Duplicate phone was accepted.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('phone', $e->errors());
        }
        $this->assertDatabaseCount('users', 2);
        $this->assertDatabaseCount('user_agreements', 0);
    }

    #[TestWith(['blocked', 'partner'])]
    #[TestWith(['pending', 'partner'])]
    #[TestWith(['active', 'admin'])]
    public function test_rejects_unavailable_sponsor_without_partial_registration(string $status, string $role): void
    {
        $sponsor = User::factory()->create(compact('status', 'role'));
        try {
            app(RegistrationService::class)->register($this->data($sponsor), 'ru', null, null);
            $this->fail('Unavailable sponsor was accepted.');
        } catch (ValidationException $e) {
            $this->assertArrayHasKey('sponsor_id', $e->errors());
        }
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('ledger_accounts', 0);
    }

    public function test_rolls_back_entire_registration_if_activation_cannot_be_issued(): void
    {
        config(['services.telegram.bot_username' => '']);
        $sponsor = User::factory()->create();
        try {
            app(RegistrationService::class)->register($this->data($sponsor), 'ru', null, null);
            $this->fail('Missing bot configuration was accepted.');
        } catch (RuntimeException $e) {
            $this->assertStringContainsString('username', $e->getMessage());
        }
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('ledger_accounts', 0);
        $this->assertDatabaseCount('user_agreements', 0);
        $this->assertDatabaseCount('telegram_activations', 0);
    }

    private function data(User $sponsor): array
    {
        return ['first_name' => 'Aidar', 'last_name' => 'Test', 'phone' => '+998901234567',
            'password' => 'test-password', 'sponsor_id' => $sponsor->id, 'agreement_accepted' => true];
    }
}
