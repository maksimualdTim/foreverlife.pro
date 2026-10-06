<?php

declare(strict_types=1);

namespace Tests\Feature\Http;

use App\Models\User;
use App\Services\Auth\TelegramActivationService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class AuthFlowTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_login_normalizes_kazakh_phone_and_authenticates_the_kz_branch(): void
    {
        $user = User::factory()->create(['market' => 'KZ', 'phone' => '+77012345678']);
        $this->post('/login', ['phone' => '+7 (701) 234-56-78', 'password' => 'password', 'remember' => true])->assertRedirect('/office');
        $this->assertAuthenticatedAs($user);
    }

    public function test_two_matching_branches_require_explicit_branch_choice_and_consume_selection_session(): void
    {
        User::factory()->create(['phone' => '+998901234567']);
        $kz = User::factory()->create(['phone' => '+998901234567', 'market' => 'KZ']);
        $this->post('/login', ['phone' => '+998901234567', 'password' => 'password'])->assertRedirect('/login/branch');
        $this->assertGuest();
        $this->post('/login/branch', ['market' => 'KZ'])->assertRedirect('/office');
        $this->assertAuthenticatedAs($kz);
        $this->delete('/logout')->assertRedirect('/login');
        $this->assertGuest();
        $this->post('/login/branch', ['market' => 'UZ'])->assertSessionHasErrors('auth');
    }

    #[TestWith(['phone', '+998000000000'])]
    #[TestWith(['phone', ['invalid']])]
    #[TestWith(['first_name', ['invalid']])]
    #[TestWith(['last_name', ['invalid']])]
    #[TestWith(['first_name', 'xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx'])]
    #[TestWith(['agreement_accepted', false])]
    #[TestWith(['password_confirmation', 'different'])]
    public function test_registration_validation_prevents_any_account_or_activation_creation(string $field, mixed $value): void
    {
        config(['services.telegram.bot_username' => 'test_bot']);
        $sponsor = User::factory()->create();
        $data = ['first_name' => 'Test', 'last_name' => 'Partner', 'phone' => '+77012345678', 'sponsor_id' => $sponsor->id,
            'password' => 'password', 'password_confirmation' => 'password', 'agreement_accepted' => true];
        $data[$field] = $value;
        $this->post('/register', $data)->assertSessionHasErrors($field === 'password_confirmation' ? 'password' : $field);
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('telegram_activations', 0);
    }

    public function test_successfully_verified_activation_authenticates_even_when_polled_after_original_expiry(): void
    {
        config(['services.telegram.bot_username' => 'test_bot']);
        $user = User::factory()->unverified()->create(['phone' => '+998901234567']);
        $service = app(TelegramActivationService::class);
        $issued = $service->issue($user);
        $service->bindTelegramUser($issued->token, 123);
        $service->verifyContact(123, $user->phone, null);
        $this->travel(31)->minutes();
        $this->withSession(['registration.pending' => ['user_id' => $user->id, 'activation_id' => $issued->activation->id, 'token' => $issued->token]])
            ->getJson('/register/activation/status')->assertOk()->assertJsonPath('status', 'authenticated');
        $this->assertAuthenticatedAs($user);
        $this->assertNull(session('registration.pending'));
    }

    public function test_guests_cannot_access_wallet_notifications_tree_or_settings(): void
    {
        foreach (['/office', '/office/balance', '/office/tree', '/office/settings', '/office/notifications'] as $route) {
            $this->get($route)->assertRedirect('/login');
        }
    }

    public function test_sponsor_search_exposes_only_active_partner_results(): void
    {
        $active = User::factory()->create(['first_name' => 'Visible']);
        User::factory()->unverified()->create(['first_name' => 'Visible']);
        User::factory()->create(['first_name' => 'Visible', 'role' => 'manager']);
        $this->getJson('/register/sponsors?search=Visible')->assertOk()->assertJsonCount(1, 'data')->assertJsonPath('data.0.id', $active->id);
    }
}
