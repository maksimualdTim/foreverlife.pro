<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\CartItem;
use App\Models\Order;
use App\Models\Package;
use App\Models\PackageEntitlement;
use App\Models\PackageUpgradeRule;
use App\Models\PackageVariant;
use App\Models\Product;
use App\Models\ProductRegion;
use App\Models\Region;
use App\Models\User;
use Carbon\CarbonImmutable;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Str;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

final class StorefrontCommerceTest extends TestCase
{
    use LazilyRefreshDatabase;

    private function product(int $pv = 40, string $price = '45.00', int $stock = 10): Product
    {
        return Product::factory()->has(ProductRegion::factory()->state(['region' => 'uz', 'pv' => $pv, 'price' => $price, 'stock' => $stock]), 'regions')->create();
    }

    private function checkoutData(): array
    {
        DB::table('payment_settings')->where('id', 1)->update(['usd_uzs_rate' => '10000', 'usd_kzt_rate' => '1000']);

        return ['idempotency_key' => (string) Str::uuid(), 'wallet' => 'regular_balance', 'delivery_method' => 'office_pickup', 'region_id' => Region::factory()->create()->id];
    }

    public function test_public_cart_shows_real_images_prices_pv_and_uses_storefront_layout(): void
    {
        $user = User::factory()->create();
        $product = $this->product();
        $this->actingAs($user)->post('/ru/cart', ['type' => 'product_purchase', 'product_id' => $product->id, 'quantity' => 2])->assertRedirect('/ru/cart');
        $this->checkoutData();

        $this->get('/ru/cart')->assertSee('data-storefront="cart"', false)->assertSee($product->gallery[0]['src'])->assertSee('90.00')->assertSee('80.00')->assertDontSee('office-sidebar');
        $this->get('/ru/favorites')->assertSee('data-storefront="favorites"', false);
        $this->get('/ru/checkout')->assertSee('data-storefront="checkout"', false)->assertSee('name="wallet"', false);
        $this->get('/office/cart')->assertNotFound();
        $this->get('/ru/products/'.$product->slug)->assertOk();
    }

    public function test_guest_shopping_intent_is_applied_after_login_and_returns_to_public_cart(): void
    {
        $product = $this->product();
        $user = User::factory()->create(['password' => 'password']);
        $this->get('/ru/shopping/intent?'.http_build_query(['action' => 'cart', 'type' => 'product_purchase', 'product_id' => $product->id]))->assertRedirectToRoute('login');
        $this->assertDatabaseCount('cart_items', 0);

        $this->post('/login', ['phone' => $user->phone, 'password' => 'password'])->assertRedirect('/ru/cart');

        $this->assertDatabaseHas('cart_items', ['user_id' => $user->id, 'product_id' => $product->id, 'quantity' => 1]);
        $this->get('/ru/cart')->assertSee($product->translations['ru']['name']);
    }

    #[TestWith(['regular_balance', '910.00', '1000.00', '80.00', 1])]
    #[TestWith(['gift_balance', '1000.00', '910.00', '0.00', 0])]
    public function test_checkout_is_atomic_idempotent_and_only_regular_funding_generates_pv(string $wallet, string $balance, string $gift, string $pv, int $events): void
    {
        Http::preventStrayRequests();
        $user = User::factory()->create(['balance' => '1000', 'gift_balance' => '1000']);
        $product = $this->product();
        $this->actingAs($user)->post('/ru/cart', ['type' => 'product_purchase', 'product_id' => $product->id, 'quantity' => 2]);
        $data = [...$this->checkoutData(), 'wallet' => $wallet];

        $this->post('/ru/checkout', $data)->assertSessionHasNoErrors()->assertRedirect();
        $order = Order::sole();
        $this->post('/ru/checkout', $data)->assertRedirect('/ru/orders/'.$order->public_id.'/confirmation');

        $this->assertSame('90.00', $order->total);
        $this->assertSame($pv, $order->pv);
        $this->assertSame($balance, $user->fresh()->balance);
        $this->assertSame($gift, $user->fresh()->gift_balance);
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'stock' => 8]);
        $this->assertDatabaseCount('orders', 1);
        $this->assertDatabaseCount('ledger_transactions', 1);
        $this->assertDatabaseCount('ledger_entries', 2);
        $this->assertDatabaseCount('pv_events', $events);
        $this->assertDatabaseCount('outbox_events', 2);
        $this->assertSame('0.00', DB::table('ledger_entries')->sum('amount'));
        $this->get('/ru/orders/'.$order->public_id.'/confirmation')->assertSee($order->public_id)->assertSee('90.00');
        $this->actingAs(User::factory()->create())->get('/office/orders/'.$order->public_id)->assertNotFound();
        Http::assertNothingSent();
    }

    public function test_packages_and_products_share_one_cart_and_checkout_with_immutable_snapshots(): void
    {
        $user = User::factory()->create(['balance' => '1000']);
        $product = $this->product();
        $variant = PackageVariant::factory()->create();
        $variant->products()->attach($product, ['quantity' => 2]);
        $this->get('/ru/catalog')->assertSee($variant->package->name)->assertSee('program-badge');
        $this->get('/ru/packages/'.$variant->package->slug)->assertSee($variant->name)->assertSee($product->translations['ru']['name']);
        $this->actingAs($user)->post('/ru/cart', ['type' => 'package_purchase', 'package_variant_id' => $variant->id])->assertSessionHasNoErrors()->assertRedirect();
        $this->post('/ru/cart', ['type' => 'product_purchase', 'product_id' => $product->id])->assertRedirect();

        $this->post('/ru/checkout', $this->checkoutData())->assertSessionHasNoErrors()->assertRedirect();

        $order = Order::with('items')->sole();
        $this->assertSame('mixed_purchase', $order->type);
        $this->assertSame('155.00', $order->total);
        $this->assertSame('290.00', $order->pv);
        $this->assertDatabaseCount('package_entitlements', 1);
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'stock' => 7]);
        $snapshot = $order->items->firstWhere('type', 'package_purchase')->snapshot;
        $variant->update(['name' => 'Changed']);
        $this->assertSame('Classic', $snapshot['variant']);
        $this->assertSame('Classic', $order->items->firstWhere('type', 'package_purchase')->fresh()->snapshot['variant']);
    }

    public function test_insufficient_funds_roll_back_every_financial_and_inventory_write(): void
    {
        $user = User::factory()->create(['balance' => '1']);
        $product = $this->product();
        $this->actingAs($user)->post('/ru/cart', ['type' => 'product_purchase', 'product_id' => $product->id]);

        $this->postJson('/ru/checkout', $this->checkoutData())->assertJsonValidationErrors('wallet');

        $this->assertDatabaseCount('orders', 0);
        $this->assertDatabaseCount('pv_events', 0);
        $this->assertDatabaseCount('ledger_entries', 0);
        $this->assertDatabaseCount('outbox_events', 0);
        $this->assertSame('1.00', $user->fresh()->balance);
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'stock' => 10]);
    }

    public function test_upgrade_uses_current_catalog_difference_additional_stock_and_original_start(): void
    {
        $this->travelTo(CarbonImmutable::parse('2026-11-14', 'Asia/Tashkent'));
        $user = User::factory()->create(['balance' => '1000']);
        $source = PackageVariant::factory()->create();
        $product = $this->product();
        $additional = $this->product();
        $source->products()->attach($product, ['quantity' => 1]);
        $target = PackageVariant::factory()->for(Package::factory()->state(['program' => 'C', 'pv' => '500', 'activity_periods' => 15, 'prices' => ['UZ' => '400.00', 'KZ' => '400.00']]))->create();
        $rule = PackageUpgradeRule::factory()->create(['source_variant_id' => $source->id, 'target_variant_id' => $target->id]);
        $rule->products()->attach($additional, ['quantity' => 1]);
        $this->actingAs($user)->post('/ru/cart', ['type' => 'package_purchase', 'package_variant_id' => $source->id]);
        $this->post('/ru/checkout', $this->checkoutData())->assertSessionHasNoErrors();
        $entitlement = PackageEntitlement::sole();
        $start = $entitlement->start_period_id;
        $source->package->update(['prices' => ['UZ' => '130.00', 'KZ' => '130.00']]);
        $this->travelTo(CarbonImmutable::parse('2027-02-08 12:00', 'Asia/Tashkent'));
        $this->get('/ru/packages/'.$target->package->slug.'/upgrade')->assertSee('270.00')->assertSee($additional->translations['ru']['name']);
        $this->post('/ru/cart', ['type' => 'package_upgrade', 'upgrade_rule_id' => $rule->id, 'entitlement_id' => $entitlement->id])->assertSessionHasNoErrors();
        $this->post('/ru/checkout', $this->checkoutData())->assertSessionHasNoErrors()->assertRedirect();

        $order = Order::where('type', 'package_upgrade')->sole();
        $this->assertSame('270.00', $order->total);
        $this->assertSame('250.00', $order->pv);
        $this->assertSame($start, $entitlement->fresh()->start_period_id);
        $this->assertSame('2028-02-08 00:00', $entitlement->fresh()->expires_at->setTimezone('Asia/Tashkent')->format('Y-m-d H:i'));
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'stock' => 9]);
        $this->assertDatabaseHas('product_regions', ['product_id' => $additional->id, 'stock' => 9]);
        $this->postJson('/ru/cart', ['type' => 'package_upgrade', 'upgrade_rule_id' => $rule->id, 'entitlement_id' => $entitlement->id])->assertUnprocessable();
    }

    public function test_b_and_c_packages_use_public_catalog_and_variant_selection_and_cart_quantities_update_totals(): void
    {
        $user = User::factory()->create();
        $first = $this->product();
        $second = $this->product(pv: 25, price: '25.00');
        $b = PackageVariant::factory()->for(Package::factory()->state(['name' => 'Starter B']))->create();
        $b->products()->attach($first, ['quantity' => 1]);
        $c = PackageVariant::factory()->for(Package::factory()->state(['name' => 'Premium C', 'program' => 'C', 'pv' => '500', 'activity_periods' => 15]))->create(['name' => 'Classic C']);
        $c->products()->attach($first, ['quantity' => 1]);
        $alternate = PackageVariant::factory()->create(['package_id' => $c->package_id, 'name' => 'Alternative C']);
        $alternate->products()->attach($second, ['quantity' => 3]);
        $this->get('/ru/catalog')->assertOk()->assertSee('Starter B')->assertSee('Premium C')->assertSee('program-badge');
        $this->get('/ru/packages/'.$c->package->slug.'?variant='.$alternate->id)->assertOk()->assertSee('data-storefront="package"', false)->assertSee('Alternative C')->assertSee($second->translations['ru']['name'])->assertSee('× 3');
        $this->actingAs($user)->post('/ru/cart', ['type' => 'product_purchase', 'product_id' => $second->id]);
        $item = CartItem::sole();
        $this->checkoutData();
        $this->patch('/ru/cart/'.$item->id, ['quantity' => 3])->assertSessionHasNoErrors();
        $this->get('/ru/cart')->assertSee('75.00');
        $this->assertSame(3, $item->fresh()->quantity);
        $this->patch('/ru/cart/'.$item->id, ['quantity' => 0])->assertSessionHasNoErrors();
        $this->get('/ru/cart')->assertSee(__('commerce.emptyCart', [], 'ru'));
        $this->assertDatabaseCount('cart_items', 0);
    }
}
