<?php

declare(strict_types=1);

namespace Tests\Feature\Http;

use App\Models\Product;
use App\Models\TelegramVerification;
use App\Models\User;
use App\Services\Auth\TelegramVerificationService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class AuthFlowTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['inertia.ssr.enabled' => false]);
    }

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
    public function test_registration_validation_prevents_any_account_or_verification_creation(string $field, mixed $value): void
    {
        config(['services.telegram.bot_username' => 'test_bot']);
        $sponsor = User::factory()->create();
        $data = ['first_name' => 'Test', 'last_name' => 'Partner', 'phone' => '+77012345678', 'sponsor_id' => $sponsor->id,
            'password' => 'password', 'password_confirmation' => 'password', 'agreement_accepted' => true];
        $data[$field] = $value;
        $this->post('/register', $data)->assertSessionHasErrors($field === 'password_confirmation' ? 'password' : $field);
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('telegram_verifications', 0);
    }

    public function test_registration_survives_refresh_and_only_website_otp_creates_and_authenticates_account(): void
    {
        config(['services.telegram.bot_username' => 'test_bot', 'services.telegram.bot_token' => 'test-token']);
        Http::preventStrayRequests();
        Http::fake(['https://api.telegram.org/bottest-token/sendMessage' => Http::response(['ok' => true])]);
        $sponsor = User::factory()->create();
        $this->post('/register', $this->registrationData($sponsor))->assertRedirect('/register');
        $pending = session('registration.pending');
        $service = app(TelegramVerificationService::class);
        $service->bind($pending['token'], 123);
        $service->confirmContact(123, '+998901234567', 'partner');
        preg_match('/(?<!\d)\d{6}(?!\d)/', Http::recorded()->last()[0]['text'], $code);

        $this->get('/register')->assertOk()->assertInertia(fn (Assert $page) => $page->where('verification.contactConfirmed', true)
            ->has('verification.otpExpiresAt')->missing('draft.password'));
        $this->assertGuest();
        $this->assertDatabaseCount('users', 1);
        $this->post('/register/verify', ['code' => $code[0]])->assertRedirect('/office');
        $user = User::where('phone', '+998901234567')->firstOrFail();
        $this->assertAuthenticatedAs($user);
        $this->assertSame(123, $user->telegram_user_id);
        $this->assertNull(session('registration.pending'));
        $this->assertDatabaseHas('ledger_accounts', ['user_id' => $user->id]);
        Http::assertSentCount(1);
    }

    public function test_editing_registration_revokes_old_link_and_code_and_restores_nonsecret_fields(): void
    {
        config(['services.telegram.bot_username' => 'test_bot']);
        $sponsor = User::factory()->create();
        $this->post('/register', $this->registrationData($sponsor))->assertRedirect('/register');
        $oldId = session('registration.pending.id');

        $this->post('/register/edit')->assertRedirect('/register');
        $this->get('/register')->assertOk()->assertInertia(fn (Assert $page) => $page->where('verification', null)
            ->where('draft.first_name', 'Test')->where('sponsor.id', $sponsor->id)->missing('draft.password'));
        $this->assertNotNull(TelegramVerification::findOrFail($oldId)->revoked_at);
        $data = $this->registrationData($sponsor);
        $data['phone'] = '+998901234568';
        $this->post('/register', $data)->assertRedirect('/register');
        $this->assertDatabaseCount('users', 1);
        $this->assertNotSame($oldId, session('registration.pending.id'));
        $this->assertGuest();
    }

    #[TestWith([null])]
    #[TestWith([123])]
    public function test_login_preserves_intended_destination_regardless_of_telegram_account(?int $telegramUserId): void
    {
        $user = User::factory()->create(['phone' => '+998901234567', 'telegram_user_id' => $telegramUserId]);
        $this->withSession(['url.intended' => '/office/settings'])->post('/login', ['phone' => $user->phone, 'password' => 'password'])
            ->assertRedirect('/office/settings');
        $this->assertAuthenticatedAs($user);
    }

    public function test_optional_telegram_linking_endpoints_are_unavailable(): void
    {
        $this->actingAs(User::factory()->create());

        $this->get('/telegram/link')->assertNotFound();
        $this->post('/telegram/link')->assertNotFound();
        $this->delete('/telegram/link')->assertNotFound();
        $this->assertDatabaseCount('telegram_verifications', 0);
    }

    public function test_missing_bot_configuration_keeps_registration_form_and_creates_no_account(): void
    {
        config(['services.telegram.bot_username' => '']);
        $sponsor = User::factory()->create();
        $this->post('/register', $this->registrationData($sponsor))->assertSessionHasErrors('phone');
        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('telegram_verifications', 0);
        $this->assertNull(session('registration.pending'));
    }

    public function test_otp_from_another_browser_session_cannot_register_an_account(): void
    {
        config(['services.telegram.bot_username' => 'test_bot']);
        $sponsor = User::factory()->create();
        $this->post('/register', $this->registrationData($sponsor))->assertRedirect('/register');
        $this->app['session']->forget(['registration.pending', 'registration.draft']);
        $this->post('/register/verify', ['code' => '123456'])->assertNotFound();
        $this->assertDatabaseCount('users', 1);
        $this->assertGuest();
    }

    private function registrationData(User $sponsor): array
    {
        return ['first_name' => 'Test', 'last_name' => 'Partner', 'phone' => '+998901234567', 'sponsor_id' => $sponsor->id,
            'password' => 'password', 'password_confirmation' => 'password', 'agreement_accepted' => true];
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

    public function test_verified_registration_restores_guest_shopping_intent_and_notifies_real_sponsor_once(): void
    {
        config(['services.telegram.bot_username' => 'test_bot', 'services.telegram.bot_token' => 'test-token']);
        Http::preventStrayRequests();
        Http::fake(['https://api.telegram.org/bottest-token/sendMessage' => Http::response(['ok' => true])]);
        $sponsor = User::factory()->create();
        $product = Product::factory()->create();
        $this->get('/ru/shopping/intent?'.http_build_query(['action' => 'favorites', 'type' => 'product_purchase', 'product_id' => $product->id]))->assertRedirectToRoute('login');
        $this->post('/register', $this->registrationData($sponsor))->assertRedirect('/register');
        $pending = session('registration.pending');
        $service = app(TelegramVerificationService::class);
        $service->bind($pending['token'], 123);
        $service->confirmContact(123, '+998901234567', 'partner');
        preg_match('/(?<!\d)\d{6}(?!\d)/', Http::recorded()->last()[0]['text'], $code);
        $this->post('/register/verify', ['code' => $code[0]])->assertRedirect('/ru/favorites');
        $user = User::where('phone', '+998901234567')->sole();
        $this->assertDatabaseHas('favorites', ['user_id' => $user->id, 'product_id' => $product->id]);
        $this->assertDatabaseHas('notifications', ['user_id' => $sponsor->id, 'type' => 'new_sponsored_partner']);
        $this->assertDatabaseCount('notifications', 1);
        $this->assertDatabaseHas('ledger_accounts', ['user_id' => $user->id, 'asset_code' => 'GIFT_BALANCE']);
        Http::assertSentCount(1);
    }
}
