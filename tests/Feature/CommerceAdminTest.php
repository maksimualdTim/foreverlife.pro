<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Order;
use App\Models\Package;
use App\Models\PackageVariant;
use App\Models\Region;
use App\Models\User;
use App\Services\ActivityPeriodService;
use App\Services\PackageService;
use App\Services\ProductService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\Support\CommerceFixtures;
use Tests\TestCase;

final class CommerceAdminTest extends TestCase
{
    use CommerceFixtures;
    use LazilyRefreshDatabase;

    public function test_admin_can_save_package_image_and_variants_in_one_editor_and_search_products_by_name_or_sku(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);
        $product = $this->product();
        $product->update(['sku' => 'FIND-123']);
        $data = ['slug' => 'start-classic', 'name' => 'Start', 'description' => 'Configured package', 'program' => 'B', 'prices' => ['UZ' => '110.00', 'KZ' => '110.00'], 'pv' => '250', 'activity_periods' => 8, 'is_active' => true, 'image' => UploadedFile::fake()->image('package.jpg'),
            'variants' => [['name' => 'Classic', 'is_active' => true, 'products' => [['product_id' => $product->id, 'quantity' => 2]]]]];
        $this->actingAs($admin)->post('/office/admin/packages', $data)->assertSessionHasNoErrors()->assertRedirect();
        $package = Package::sole();
        $variant = $package->variants()->sole();
        Storage::disk('public')->assertExists($package->image_path);
        $this->assertDatabaseHas('package_variant_products', ['package_variant_id' => $variant->id, 'product_id' => $product->id, 'quantity' => 2]);
        $this->get('/office/admin/packages/products?q=FIND-123')->assertJsonPath('data.0.id', $product->id);
        $this->get('/office/admin/packages/products?q='.urlencode($product->translations['ru']['name']))->assertJsonPath('data.0.id', $product->id);
        $data['image'] = null;
        $data['variants'][0]['id'] = $variant->id;
        $data['variants'][0]['name'] = 'Edited';
        $data['variants'][0]['products'][0]['quantity'] = 3;
        $this->put('/office/admin/packages/'.$package->id, $data)->assertSessionHasNoErrors();
        $this->assertDatabaseHas('package_variant_products', ['package_variant_id' => $variant->id, 'quantity' => 3]);
        $this->get('/office/admin/packages/'.$package->id.'/edit')->assertInertia(fn (Assert $page) => $page->component('admin/packages/form')->where('package.variants.0.name', 'Edited'));
    }

    public function test_upgrade_rules_validate_programs_market_and_additional_product_quantities(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $product = $this->product();
        $source = PackageVariant::factory()->create();
        $target = PackageVariant::factory()->for(Package::factory()->state(['program' => 'C', 'pv' => '500', 'activity_periods' => 15, 'prices' => ['UZ' => '400.00', 'KZ' => '400.00']]))->create();
        $data = ['source_variant_id' => $source->id, 'target_variant_id' => $target->id, 'market' => 'UZ', 'is_active' => true, 'products' => [['product_id' => $product->id, 'quantity' => 2]]];
        $this->actingAs($admin)->post('/office/admin/package-upgrade-rules', $data)->assertSessionHasNoErrors();
        $this->assertDatabaseHas('package_upgrade_rule_products', ['product_id' => $product->id, 'quantity' => 2]);
        $invalid = PackageVariant::factory()->create();
        $this->post('/office/admin/package-upgrade-rules', [...$data, 'target_variant_id' => $invalid->id])->assertSessionHasErrors('target_variant_id');
        $this->actingAs(User::factory()->create())->get('/office/admin/packages')->assertForbidden();
    }

    public function test_geography_crud_enforces_country_and_protects_references(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $region = Region::factory()->create();
        $this->actingAs($admin)->post('/office/admin/districts', ['region_id' => $region->id, 'name' => 'New district'])->assertSessionHasNoErrors();
        $this->patch('/office/admin/regions/'.$region->id, ['name' => 'Edited region'])->assertSessionHasNoErrors();
        $this->get('/office/admin/geography?country=UZ')->assertOk();
        $this->delete('/office/admin/regions/'.$region->id)->assertSessionHasErrors('geography');
        $this->assertDatabaseHas('districts', ['region_id' => $region->id, 'country' => 'UZ', 'name' => 'New district']);
    }

    public function test_delivery_is_idempotent_and_does_not_deduct_stock_again(): void
    {
        $user = User::factory()->create(['balance' => '100']);
        $product = $this->product();
        $this->actingAs($user)->post('/ru/cart', ['type' => 'product_purchase', 'product_id' => $product->id]);
        $this->post('/ru/checkout', $this->checkoutData())->assertSessionHasNoErrors();
        $order = Order::sole();
        $this->actingAs(User::factory()->create(['role' => 'admin']))->patch('/office/admin/orders/'.$order->public_id, ['status' => 'delivered'])->assertSessionHasNoErrors();
        $this->patch('/office/admin/orders/'.$order->public_id, ['status' => 'delivered'])->assertSessionHasNoErrors();
        $this->assertNotNull($order->fresh()->delivered_at);
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'stock' => 9]);
        $this->assertDatabaseCount('notifications', 1);
    }

    public function test_cashback_settings_are_versioned_and_frozen_for_existing_periods(): void
    {
        $period = app(ActivityPeriodService::class)->at();
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)->patch('/office/admin/bonus-settings', ['tiers' => [['minimum' => '0', 'rate' => '35']]])->assertSessionHasNoErrors();
        $this->assertSame('30', $period->fresh()->cashback_tiers[0]['rate']);
        $this->assertDatabaseCount('bonus_settings', 2);
        $this->patch('/office/admin/bonus-settings', ['tiers' => [['minimum' => '150', 'rate' => '35']]])->assertSessionHasErrors('tiers');
    }

    public function test_replacing_product_and_package_images_preserves_files_used_by_historical_orders(): void
    {
        Storage::fake('public');
        $user = User::factory()->create(['balance' => '1000']);
        $product = $this->product();
        $productPath = UploadedFile::fake()->image('old-product.jpg')->store('products', 'public');
        $productUrl = Storage::disk('public')->url($productPath);
        $product->update(['gallery' => [['src' => $productUrl, 'path' => $productPath]]]);
        $variant = PackageVariant::factory()->create();
        $variant->products()->attach($product, ['quantity' => 1]);
        $package = $variant->package;
        $packagePath = UploadedFile::fake()->image('old-package.jpg')->store('packages', 'public');
        $package->update(['image_path' => $packagePath]);
        $this->actingAs($user)->post('/ru/cart', ['type' => 'package_purchase', 'package_variant_id' => $variant->id]);
        $this->post('/ru/checkout', $this->checkoutData())->assertSessionHasNoErrors();
        $order = Order::with('items')->sole();
        app(ProductService::class)->save($product, ['slug' => $product->slug, 'category_key' => $product->category_key, 'sku' => $product->sku, 'translations' => $product->translations, 'gallery' => [], 'regions' => ['uz' => ['price' => '100', 'pv' => 25, 'stock' => 8]]], [UploadedFile::fake()->image('new-product.jpg')]);
        app(PackageService::class)->save($package, [...$package->only(['slug', 'name', 'description', 'program', 'prices', 'pv', 'activity_periods', 'is_active']), 'image' => UploadedFile::fake()->image('new-package.jpg'), 'variants' => [['id' => $variant->id, 'name' => 'Renamed', 'is_active' => true, 'products' => [['product_id' => $product->id, 'quantity' => 2]]]]]);
        Storage::disk('public')->assertExists($productPath);
        Storage::disk('public')->assertExists($packagePath);
        $this->assertSame($productUrl, $order->items->sole()->fresh()->contents[0]['image']);
        $this->assertSame(Storage::disk('public')->url($packagePath), $order->items->sole()->fresh()->image);
        $this->assertSame('Classic', $order->items->sole()->fresh()->snapshot['variant']);
        $this->assertSame(1, $order->items->sole()->fresh()->contents[0]['quantity']);
    }
}
