<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\Product;
use App\Models\ProductRegion;
use App\Models\User;
use Database\Seeders\ProductSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

final class ProductTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->withoutVite();
    }

    public function test_admin_can_view_the_product_list_create_form_and_edit_form(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $product = Product::factory()->has(ProductRegion::factory()->state(['region' => 'uz']), 'regions')->create();

        $this->actingAs($admin)->get('/office/admin/products')
            ->assertInertia(fn (Assert $page) => $page->component('admin/products/index')->has('products.data', 1)->where('products.data.0.id', $product->id));
        $this->get('/office/admin/products/create')
            ->assertInertia(fn (Assert $page) => $page->component('admin/products/form')->where('product', null));
        $this->get('/office/admin/products/'.$product->id.'/edit')
            ->assertInertia(fn (Assert $page) => $page->component('admin/products/form')->where('product.slug', $product->slug)->where('product.regions.uz', ['price' => '120000.00', 'pv' => 10, 'stock' => 5]));
    }

    public static function adminEndpoints(): array
    {
        return [
            ['GET', '/office/admin/products'],
            ['GET', '/office/admin/products/create'],
            ['POST', '/office/admin/products'],
            ['GET', '/office/admin/products/1/edit'],
            ['PUT', '/office/admin/products/1'],
            ['DELETE', '/office/admin/products/1'],
        ];
    }

    #[DataProvider('adminEndpoints')]
    public function test_guests_are_redirected_to_login_for_all_product_endpoints(string $method, string $url): void
    {
        $this->call($method, $url)->assertRedirectToRoute('login');
    }

    public static function nonAdminRoles(): array
    {
        return [['partner'], ['manager'], ['accountant'], ['storekeeper']];
    }

    #[DataProvider('nonAdminRoles')]
    public function test_non_admin_roles_cannot_read_or_modify_products(string $role): void
    {
        $user = User::factory()->create(['role' => $role]);
        $product = Product::factory()->create();

        $this->actingAs($user)->get('/office/admin/products')->assertForbidden();
        $this->post('/office/admin/products', [])->assertForbidden();
        $this->get('/office/admin/products/'.$product->id.'/edit')->assertForbidden();
        $this->put('/office/admin/products/'.$product->id, [])->assertForbidden();
        $this->delete('/office/admin/products/'.$product->id)->assertForbidden();

        $this->assertModelExists($product);
        $this->assertDatabaseCount('products', 1);
    }

    public function test_admin_creates_translations_gallery_and_both_regional_offers(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);
        $data = $this->payload();
        $data['ignored'] = 'must not persist';
        unset($data['gallery']);

        $response = $this->actingAs($admin)->post('/office/admin/products', $data);

        $product = Product::query()->sole();
        $response->assertRedirectToRoute('admin.products.edit', $product)->assertSessionHasNoErrors();
        $this->assertSame('silk-face', $product->slug);
        foreach (['ru', 'kk', 'uz'] as $locale) {
            $this->assertSame('Product '.$locale, $product->translations[$locale]['name']);
            $this->assertSame('<p><strong>Care</strong></p>', $product->translations[$locale]['short_description']);
        }
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'region' => 'uz', 'price' => '120000.50', 'pv' => 12, 'stock' => 0]);
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'region' => 'kk', 'price' => '5000.25', 'pv' => 9, 'stock' => 7]);
        Storage::disk('public')->assertExists($product->gallery[0]['path']);
    }

    public function test_update_reorders_retained_images_replaces_uploads_and_saves_zero_values(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)->post('/office/admin/products', $this->payload())->assertSessionHasNoErrors();
        $product = Product::query()->sole();
        $oldPath = $product->gallery[0]['path'];
        $data = $this->payload();
        $data['regions']['kk'] = ['price' => '0', 'pv' => 0, 'stock' => 0];
        $data['translations']['uz']['name'] = 'Updated';
        $data['_method'] = 'put';

        $this->post('/office/admin/products/'.$product->id, $data)->assertSessionHasNoErrors();

        $product->refresh();
        $this->assertSame('Updated', $product->translations['uz']['name']);
        $this->assertSame(2, $product->regions()->count());
        Storage::disk('public')->assertMissing($oldPath);
        Storage::disk('public')->assertExists($product->gallery[0]['path']);
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'region' => 'kk', 'price' => '0.00', 'pv' => 0, 'stock' => 0]);

        $gallery = config('website.products.forever-life-silk-face.images');
        $product->update(['gallery' => [$gallery[0], $gallery[1]]]);
        $data['gallery'] = [$gallery[1]['src'], $gallery[0]['src']];
        $data['images'] = [];
        $this->put('/office/admin/products/'.$product->id, $data)->assertSessionHasNoErrors();
        $this->assertSame([$gallery[1]['src'], $gallery[0]['src']], array_column($product->fresh()->gallery, 'src'));
    }

    public function test_delete_removes_the_product_regional_offers_uploaded_images_and_public_url(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)->post('/office/admin/products', $this->payload());
        $product = Product::query()->sole();
        $path = $product->gallery[0]['path'];

        $this->delete('/office/admin/products/'.$product->id)->assertRedirectToRoute('admin.products.index');

        $this->assertModelMissing($product);
        $this->assertDatabaseCount('product_regions', 0);
        Storage::disk('public')->assertMissing($path);
        $this->get('/ru/products/silk-face')->assertNotFound();
        $this->get('/ru/parfume')->assertOk();
        $this->get('/ru/self-care')->assertOk();
        $this->get('/sitemap.xml')->assertDontSee('/products/silk-face');
    }

    public function test_creation_requires_all_languages_both_regions_and_a_gallery(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)->post('/office/admin/products', [])->assertSessionHasErrors([
            'slug', 'category_key', 'translations.ru', 'translations.kk', 'translations.uz', 'regions.kk', 'regions.uz', 'gallery',
        ]);

        $this->assertDatabaseCount('products', 0);
        $this->assertDatabaseCount('product_regions', 0);
    }

    public static function invalidValues(): array
    {
        return [
            'negative price' => ['regions.uz.price', '-0.01'],
            'too precise price' => ['regions.kk.price', '1.234'],
            'oversized price' => ['regions.uz.price', '1000000000000'],
            'negative pv' => ['regions.kk.pv', -1],
            'fractional pv' => ['regions.uz.pv', '1.5'],
            'negative stock' => ['regions.uz.stock', -1],
            'fractional stock' => ['regions.kk.stock', '0.5'],
            'oversized stock' => ['regions.uz.stock', '2147483648'],
            'missing translation' => ['translations.kk.name', ''],
            'missing category' => ['translations.uz.category', ''],
            'missing type' => ['translations.ru.product_type', ''],
            'missing description' => ['translations.kk.short_description', ''],
            'missing details' => ['translations.uz.details', []],
            'associative details' => ['translations.uz.details', ['wrong' => ['title' => 'Title', 'content' => '<p>Content</p>']]],
            'empty rich description' => ['translations.kk.short_description', '<p><br></p>'],
            'empty rich details' => ['translations.uz.details.0.content', '<p>&nbsp;</p>'],
            'active content only' => ['translations.ru.short_description', '<script>alert(1)</script>'],
            'invalid category' => ['category_key', 'unknown'],
            'invalid slug' => ['slug', '../invalid'],
            'foreign image path' => ['gallery.0', '/storage/private.jpg'],
            'unexpected region' => ['regions.ru', ['price' => 0, 'pv' => 0, 'stock' => 0]],
        ];
    }

    #[DataProvider('invalidValues')]
    public function test_invalid_product_input_is_rejected_without_persisting_changes(string $field, mixed $value): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);
        $data = $this->payload();
        data_set($data, $field, $value);

        $this->actingAs($admin)->post('/office/admin/products', $data)
            ->assertSessionHasErrors($field === 'regions.ru' ? 'regions' : $field);

        $this->assertDatabaseCount('products', 0);
        Storage::disk('public')->assertDirectoryEmpty('products');
    }

    public function test_duplicate_slugs_and_unsafe_or_oversized_images_are_rejected(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);
        Product::factory()->create(['slug' => 'silk-face']);
        $data = $this->payload();
        $data['images'] = [UploadedFile::fake()->create('script.svg', 20, 'image/svg+xml'), UploadedFile::fake()->image('large.jpg')->size(5121)];

        $this->actingAs($admin)->post('/office/admin/products', $data)->assertSessionHasErrors(['slug', 'images.0', 'images.1']);

        $this->assertDatabaseCount('products', 1);
        Storage::disk('public')->assertDirectoryEmpty('products');
    }

    public function test_rich_text_keeps_formatting_and_safe_links_while_removing_active_content(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);
        $data = $this->payload();
        $data['translations']['ru']['name'] = '<script>unsafeName()</script>';
        $data['translations']['ru']['short_description'] = '<p onclick="unsafe()"><strong>Care</strong><script>unsafe()</script><img src=x onerror=unsafe()></p>';
        $data['translations']['ru']['details'][0]['content'] = '<ul><li>Safe</li></ul><a href="javascript:unsafe()">Unsafe link</a><a href="https://example.com/certificate.pdf" onclick="unsafe()">Certificate</a><svg><script>unsafe()</script></svg><iframe srcdoc="unsafe()"></iframe>';

        $this->actingAs($admin)->post('/office/admin/products', $data)->assertSessionHasNoErrors();

        $product = Product::query()->sole();
        $this->assertSame('<p><strong>Care</strong></p>', $product->translations['ru']['short_description']);
        $response = $this->get('/ru/products/silk-face');
        $response->assertSee('<strong>Care</strong>', false)->assertSee('<ul><li>Safe</li></ul>', false)
            ->assertSee('href="https://example.com/certificate.pdf"', false)->assertSee('&lt;script&gt;unsafeName()', false)
            ->assertDontSee('<script>unsafeName()', false)->assertDontSee('onclick=', false)->assertDontSee('javascript:', false)
            ->assertDontSee('<iframe', false)->assertDontSee('onerror=', false)->assertDontSee('<svg><script>', false);
    }

    public function test_public_pages_use_saved_translations_and_both_regions_with_uzbekistan_as_default(): void
    {
        Storage::fake('public');
        $admin = User::factory()->create(['role' => 'admin']);
        $this->actingAs($admin)->post('/office/admin/products', $this->payload())->assertSessionHasNoErrors();

        $response = $this->get('/kk/products/silk-face');

        $response->assertSee('Product kk')->assertSee('1 452 006 050.00 UZS')->assertSee('12 PV')->assertSee('2 450 122.50 KZT')->assertSee('9 PV')
            ->assertSee('Қоймада жоқ')->assertSee('role="combobox"', false)
            ->assertHeaderMissing('Set-Cookie')->assertHeader('Cache-Control', 'max-age=0, public');
        $document = new \DOMDocument;
        @$document->loadHTML($response->getContent());
        $xpath = new \DOMXPath($document);
        $this->assertSame(1, $xpath->query('//div[@data-region-offer="kk"][@hidden]')->length);
        $this->assertSame(1, $xpath->query('//div[@data-region-offer="uz"][not(@hidden)]')->length);
        $this->get('/uz/catalog')->assertSee('Product uz')->assertSee('1 452 006 050.00 UZS');
        $this->get('/ru/catalog/cosmetics?q=Product')->assertSee('Product ru');
    }

    public function test_product_edits_change_the_public_etag_price_and_stock_badge(): void
    {
        $product = Product::factory()->has(ProductRegion::factory()->state(['stock' => 0]), 'regions')->create();
        $initial = $this->get('/ru/products/'.$product->slug)->assertSee('Нет в наличии');
        $product->regions()->where('region', 'uz')->update(['price' => '99000.00', 'pv' => 25, 'stock' => 2]);

        $updated = $this->withHeaders(['If-None-Match' => $initial->headers->get('ETag')])->get('/ru/products/'.$product->slug);

        $updated->assertOk()->assertSee('1 197 900 000.00 UZS')->assertSee('25 PV');
        $this->assertNotSame($initial->headers->get('ETag'), $updated->headers->get('ETag'));
        $document = new \DOMDocument;
        @$document->loadHTML($updated->getContent());
        $this->assertSame(0, (new \DOMXPath($document))->query('//div[@data-region-offer="uz"]//span[contains(text(), "Нет в наличии")]')->length);
    }

    public function test_catalog_import_preserves_existing_details_and_does_not_overwrite_admin_changes(): void
    {
        $this->seed(ProductSeeder::class);
        $product = Product::query()->where('slug', 'forever-life-silk-face')->firstOrFail();
        $product->regions()->where('region', 'uz')->update(['price' => '123.45', 'stock' => 3]);
        $count = Product::query()->count();

        $this->seed(ProductSeeder::class);

        $this->assertDatabaseCount('products', $count);
        $this->assertDatabaseHas('product_regions', ['product_id' => $product->id, 'region' => 'uz', 'price' => '123.45', 'stock' => 3]);
        $this->get('/ru/products/forever-life-silk-face')->assertSee('Sodium Lauroyl Sarcosinate')->assertSee('Состав (на русском)')->assertSee('100 мл');
    }

    /** @return array<string, mixed> */
    private function payload(): array
    {
        $translations = [];
        foreach (['ru', 'kk', 'uz'] as $locale) {
            $translations[$locale] = [
                'name' => 'Product '.$locale,
                'category' => 'Care '.$locale,
                'product_type' => 'Foam, 100 ml '.$locale,
                'short_description' => '<p><strong>Care</strong></p>',
                'details' => [['title' => 'Details '.$locale, 'content' => '<p>Ingredients '.$locale.'</p>']],
            ];
        }

        return [
            'slug' => 'silk-face',
            'category_key' => 'cosmetics',
            'sku' => 'SKU-1',
            'translations' => $translations,
            'regions' => ['uz' => ['price' => '120000.50', 'pv' => 12, 'stock' => 0], 'kk' => ['price' => '5000.25', 'pv' => 9, 'stock' => 7]],
            'gallery' => [],
            'images' => [UploadedFile::fake()->image('product.jpg', 640, 800)],
        ];
    }
}
