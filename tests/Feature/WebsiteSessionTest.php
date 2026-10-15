<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Tests\TestCase;

final class WebsiteSessionTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_guests_receive_no_account_details_and_the_response_cannot_be_cached(): void
    {
        $this->getJson('/website/session')
            ->assertOk()
            ->assertExactJson(['authenticated' => false, 'name' => null])
            ->assertHeader('Cache-Control', 'max-age=0, no-store, private')
            ->assertHeader('Vary', 'Cookie')
            ->assertHeader('X-Robots-Tag', 'noindex');
    }

    public function test_only_the_current_users_display_name_is_returned_without_sensitive_fields(): void
    {
        $user = User::factory()->make(['id' => 15, 'first_name' => 'Алия', 'last_name' => 'Каримова']);

        $this->actingAs($user)->getJson('/website/session?user_id=99')
            ->assertOk()
            ->assertExactJson(['authenticated' => true, 'name' => 'Алия Каримова'])
            ->assertHeader('Cache-Control', 'max-age=0, no-store, private');
    }

    public function test_authenticated_names_never_appear_in_cached_public_html(): void
    {
        $this->withoutVite();
        $user = User::factory()->make(['id' => 15, 'first_name' => 'PrivateFirstname', 'last_name' => 'PrivateLastname']);

        $this->actingAs($user)->get('/ru')
            ->assertOk()
            ->assertHeader('Cache-Control', 'max-age=0, public')
            ->assertDontSee('PrivateFirstname')
            ->assertDontSee('PrivateLastname');
    }
}
