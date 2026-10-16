<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Package;
use App\Models\PackageVariant;
use App\Models\ProductRegion;
use App\Models\Region;
use App\Models\User;
use App\Services\CartService;
use App\Services\OrderService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Tests\Support\CommerceFixtures;
use Tests\TestCase;

final class StorefrontImprovementsTest extends TestCase
{
    use CommerceFixtures;
    use LazilyRefreshDatabase;

    public function test_phone_region_controls_prices_delivery_currency_and_stock_even_when_account_market_differs(): void
    {
        $user = User::factory()->create(['market' => 'UZ', 'phone' => '+7 (701) 234-56-78', 'balance' => '100']);
        $product = $this->product(price: '10.00');
        ProductRegion::factory()->create(['product_id' => $product->id, 'region' => 'kk', 'price' => '25.00', 'pv' => 40, 'stock' => 5]);
        $this->actingAs($user)->getJson('/website/session')->assertJsonPath('region', 'kk')->assertHeader('Cache-Control', 'max-age=0, no-store, private');
        $this->post('/ru/cart', ['type' => 'product_purchase', 'product_id' => $product->id, 'quantity' => 2]);
        $data = $this->checkoutData(Region::factory()->create(['country' => 'KZ']));
        $this->get('/ru/cart')->assertSee('data-account-region="kk"', false)->assertSee('50.00')->assertSee('25 000.00 KZT');
        $this->postJson('/ru/checkout', [...$data, 'region_id' => Region::factory()->create(['country' => 'UZ'])->id])->assertJsonValidationErrors('region_id');
        $this->post('/ru/checkout', [...$data, 'region' => 'uz', 'price' => '0.01'])->assertSessionHasNoErrors();
        $order = Order::sole();
        $this->assertSame('50.00', $order->total);
        $this->assertSame('KZ', $order->market);
        $this->assertSame('KZT', $order->currency);
        $this->assertSame('50000.00', $order->original_total);
        $this->assertSame('50.00', $user->fresh()->balance);
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'region' => 'kk', 'stock' => 3]);
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'region' => 'uz', 'stock' => 10]);
    }

    public function test_current_rates_only_change_public_currency_prices_and_never_convert_the_wallet_debit_again(): void
    {
        $user = User::factory()->create(['balance' => '100']);
        $product = $this->product(price: '12.34');
        $data = $this->checkoutData();
        $this->get('/ru/products/'.$product->slug)->assertSee('123 400.00 UZS');
        app(CartService::class)->add($user, ['type' => 'product_purchase', 'product_id' => $product->id, 'quantity' => 3]);
        $first = app(OrderService::class)->checkout($user, $data);
        $this->assertSame('37.02', $first->total);
        $this->assertSame('370200.00', $first->original_total);
        $this->assertSame('62.98', $user->fresh()->balance);
        DB::table('payment_settings')->where('id', 1)->update(['usd_uzs_rate' => '15000']);
        $this->get('/ru/products/'.$product->slug)->assertSee('185 100.00 UZS');
        app(CartService::class)->add($user, ['type' => 'product_purchase', 'product_id' => $product->id]);
        $second = app(OrderService::class)->checkout($user, [...$data, 'idempotency_key' => (string) Str::uuid()]);
        $this->assertSame('12.34', $second->total);
        $this->assertSame('185100.00', $second->original_total);
        $this->assertSame('50.64', $user->fresh()->balance);
        $this->assertSame('10000.0000', $first->fresh()->exchange_rate);
        $this->assertSame('0.00', DB::table('ledger_entries')->sum('amount'));
    }

    public function test_favorites_toggle_for_products_and_packages_and_are_isolated_between_users(): void
    {
        $user = User::factory()->create();
        $product = $this->product();
        $package = Package::factory()->create();
        foreach ([['type' => 'product_purchase', 'product_id' => $product->id], ['type' => 'package_purchase', 'package_id' => $package->id]] as $data) {
            $this->actingAs($user)->postJson('/ru/favorites', $data)->assertJsonPath('favorite', true);
            $this->get('/ru/favorites')->assertSee('is-favorite')->assertSee('aria-pressed="true"', false);
            $this->postJson('/ru/favorites', $data)->assertJsonPath('favorite', false);
            $this->assertDatabaseCount('favorites', 0);
            $this->postJson('/ru/favorites', [...$data, 'favorite' => true])->assertJsonPath('favorite', true);
            $this->postJson('/ru/favorites', [...$data, 'favorite' => false])->assertJsonPath('favorite', false);
        }
        $this->postJson('/ru/favorites', ['type' => 'product_purchase', 'product_id' => $product->id])->assertJsonPath('favorite', true);
        $this->getJson('/website/session')->assertJsonPath('favorites', ['product:'.$product->id]);
        $this->actingAs(User::factory()->create())->getJson('/website/session')->assertJsonPath('favorites', []);
        $this->get('/ru/catalog')->assertHeaderMissing('Set-Cookie')->assertDontSee('is-favorite');
    }

    public function test_storefront_reuses_custom_selects_and_changes_quantities_without_update_buttons(): void
    {
        $product = $this->product();
        $variant = PackageVariant::factory()->create();
        $variant->products()->attach($product, ['quantity' => 1]);
        $this->get('/ru/products/'.$product->slug)->assertSee('id="shop-region-options"', false)->assertSee('data-select-trigger', false);
        $this->get('/ru/packages/'.$variant->package->slug)->assertSee('id="package-variant-options"', false)->assertSee('data-variant-select', false)->assertDontSee('Обновить');
        $user = User::factory()->create();
        app(CartService::class)->add($user, ['type' => 'package_purchase', 'package_variant_id' => $variant->id]);
        $this->actingAs($user)->get('/ru/cart')->assertDontSee('data-quantity-control', false)->assertDontSee('Обновить');
        app(CartService::class)->add($user, ['type' => 'product_purchase', 'product_id' => $product->id]);
        $this->get('/ru/cart')->assertSee('data-quantity-control', false)->assertDontSee('quantity-save')->assertDontSee('Обновить');
    }

    public function test_catalog_conversion_preserves_original_values_rates_and_historical_orders(): void
    {
        $migration = require database_path('migrations/2026_10_16_062303_convert_catalog_prices_to_conventional_units.php');
        $migration->down();
        DB::table('payment_settings')->where('id', 1)->update(['usd_uzs_rate' => '10000', 'usd_kzt_rate' => '500']);
        $product = $this->product(price: '125000');
        $package = Package::factory()->create(['prices' => ['UZ' => '1100000', 'KZ' => '110000']]);
        $order = Order::factory()->create(['total' => '17.89', 'original_total' => '200000']);
        $migration->up();
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'price' => '12.50']);
        $this->assertSame(['KZ' => '220.00', 'UZ' => '110.00'], $package->fresh()->prices);
        $this->assertSame('17.89', $order->fresh()->total);
        $this->assertSame('200000.00', $order->fresh()->original_total);
        $original = json_decode(DB::table('product_regions')->where('product_id', $product->id)->value('legacy_currency_price'), true);
        $this->assertSame('125000.00', $original['price']);
        $this->assertSame('10000.0000', $original['rate']);
        $migration->down();
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'price' => '125000']);
        $this->assertSame(['KZ' => '110000', 'UZ' => '1100000'], $package->fresh()->prices);
        $migration->up();
    }
}
