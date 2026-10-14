<?php

declare(strict_types=1);

namespace Tests\Feature\Http;

use App\Models\User;
use App\Services\Auth\TelegramVerificationService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class TelegramLinkControllerTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['inertia.ssr.enabled' => false, 'services.telegram.bot_username' => 'test_bot', 'services.telegram.bot_token' => 'test-token']);
    }

    public function test_authenticated_user_can_skip_suggestion_and_keep_intended_destination(): void
    {
        $user = User::factory()->create();
        $this->actingAs($user)->get('/telegram/link')->assertInertia(fn (Assert $page) => $page->component('auth/link-telegram')->where('verification', null));
        $this->withSession(['url.intended' => '/office/settings'])->delete('/telegram/link')->assertRedirect('/office/settings');
        $this->assertNull($user->fresh()->telegram_user_id);
        $this->assertAuthenticatedAs($user);
    }

    public function test_own_contact_links_telegram_and_suggestion_redirects_after_polling(): void
    {
        Http::preventStrayRequests();
        Http::fake(['https://api.telegram.org/bottest-token/sendMessage' => Http::response(['ok' => true])]);
        $user = User::factory()->create(['phone' => '+998901234567']);
        $this->actingAs($user)->post('/telegram/link')->assertRedirect('/telegram/link');
        $service = app(TelegramVerificationService::class);
        $service->bind(session('telegram.link.token'), 123);
        $service->confirmContact(123, $user->phone, 'partner');
        $this->get('/telegram/link')->assertRedirect('/office');
        $this->assertSame(123, $user->fresh()->telegram_user_id);
        $this->assertNull(session('telegram.link'));
        Http::assertSentCount(1);
    }

    public function test_expired_link_can_be_restarted_from_the_suggestion(): void
    {
        $this->freezeTime();
        $user = User::factory()->create();
        $this->actingAs($user)->post('/telegram/link')->assertRedirect('/telegram/link');
        $oldId = session('telegram.link.id');
        $this->travel(24)->hours();
        $this->get('/telegram/link')->assertInertia(fn (Assert $page) => $page->where('verification', null));
        $this->post('/telegram/link')->assertRedirect('/telegram/link');
        $this->assertNotSame($oldId, session('telegram.link.id'));
    }

    public function test_guests_cannot_create_or_skip_telegram_linking(): void
    {
        $this->post('/telegram/link')->assertRedirect('/login');
        $this->delete('/telegram/link')->assertRedirect('/login');
    }
}
