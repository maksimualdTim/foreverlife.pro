<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Favorite;
use App\Models\Package;
use App\Models\PackageVariant;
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
            ->assertExactJson(['authenticated' => false, 'name' => null, 'region' => null, 'favorites' => [], 'cart_count' => 0])
            ->assertHeader('Cache-Control', 'max-age=0, no-store, private')
            ->assertHeader('Vary', 'Cookie')
            ->assertHeader('X-Robots-Tag', 'noindex');
    }

    public function test_only_the_current_users_display_name_is_returned_without_sensitive_fields(): void
    {
        $user = User::factory()->make(['id' => 15, 'first_name' => 'Алия', 'last_name' => 'Каримова']);

        $this->actingAs($user)->getJson('/website/session?user_id=99')
            ->assertOk()
            ->assertExactJson(['authenticated' => true, 'name' => 'Алия Каримова', 'region' => 'uz', 'favorites' => [], 'cart_count' => 0])
            ->assertHeader('Cache-Control', 'max-age=0, no-store, private');
    }

    public function test_session_counts_cart_quantities_and_favorites_only_for_the_current_user(): void
    {
        $user = User::factory()->create();
        $otherUser = User::factory()->create();
        CartItem::factory()->create(['user_id' => $user->id, 'quantity' => 3]);
        $variant = PackageVariant::factory()->create();
        CartItem::factory()->create(['user_id' => $user->id, 'product_id' => null, 'package_variant_id' => $variant->id, 'line_key' => 'package:'.$variant->id, 'type' => 'package_purchase']);
        CartItem::factory()->create(['user_id' => $otherUser->id, 'quantity' => 8]);
        $productFavorite = Favorite::factory()->create(['user_id' => $user->id]);
        $package = Package::factory()->create();
        Favorite::factory()->create(['user_id' => $user->id, 'product_id' => null, 'package_id' => $package->id]);
        Favorite::factory()->create(['user_id' => $otherUser->id]);

        $this->actingAs($user)->getJson('/website/session?user_id='.$otherUser->id)
            ->assertOk()
            ->assertJsonPath('cart_count', 4)
            ->assertJsonCount(2, 'favorites')
            ->assertJsonFragment(['favorites' => ['product:'.$productFavorite->product_id, 'package:'.$package->id]])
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
