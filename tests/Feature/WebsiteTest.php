<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Support\Facades\DB;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

final class WebsiteTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();
        $this->app['url']->forceRootUrl('http://localhost');
        $this->withoutVite();
    }

    public static function publicPages(): array
    {
        $data = require __DIR__.'/../../config/website.php';
        $cases = [];
        foreach (['uz' => 'Baxt', 'ru' => 'Счастье', 'kk' => 'Бақыт'] as $locale => $word) {
            foreach (['', '/about', '/team', '/parfume', '/self-care', '/blog', '/contacts', '/catalog', '/catalog/perfumery', '/catalog/cosmetics'] as $path) {
                $cases[$locale.$path] = [$locale, $path, $word];
            }
            foreach (array_keys($data['products']) as $slug) {
                $cases[$locale.'/products/'.$slug] = [$locale, '/products/'.$slug, $word];
            }
            foreach (array_keys($data['articles']) as $slug) {
                $cases[$locale.'/blog/'.$slug] = [$locale, '/blog/'.$slug, $word];
            }
        }

        return $cases;
    }

    #[DataProvider('publicPages')]
    public function test_renders_localized_content_metadata_and_assets_without_database_queries(string $locale, string $path, string $word): void
    {
        $queries = [];
        DB::listen(function ($query) use (&$queries): void {
            $queries[] = $query->sql;
        });

        $response = $this->get('/'.$locale.$path);

        $response->assertOk()->assertHeader('Content-Language', $locale)
            ->assertSee('<html lang="'.$locale.'">', false)
            ->assertSee($word)->assertSee('<h1', false)
            ->assertSee('rel="canonical" href="http://localhost/'.$locale.$path.'"', false)
            ->assertSee('hreflang="uz"', false)->assertSee('hreflang="ru"', false)->assertSee('hreflang="kk"', false)->assertSee('hreflang="x-default"', false)
            ->assertSee('application/ld+json')->assertDontSee('data-page=')->assertDontSee('website.');
        $this->assertSame([], $queries);
        $document = new \DOMDocument;
        @$document->loadHTML($response->getContent());
        $xpath = new \DOMXPath($document);
        $this->assertSame(1, $xpath->query('//h1')->length);
        foreach ($xpath->query('//img') as $image) {
            $this->assertFileExists(public_path(ltrim(parse_url($image->getAttribute('src'), PHP_URL_PATH), '/')));
            $this->assertNotSame('', $image->getAttribute('width'));
            $this->assertNotSame('', $image->getAttribute('height'));
            foreach (explode(',', $image->getAttribute('srcset')) as $candidate) {
                $url = explode(' ', trim($candidate))[0];
                if ($url !== '') {
                    $this->assertFileExists(public_path(ltrim($url, '/')));
                }
            }
        }
        foreach ($xpath->query('//a[starts-with(@href, "/website/media/")] | //source[starts-with(@src, "/website/media/")]') as $media) {
            $url = $media->getAttribute($media->tagName === 'a' ? 'href' : 'src');
            $this->assertFileExists(public_path(ltrim($url, '/')));
        }
        foreach ($xpath->query('//script[@type="application/ld+json"]') as $script) {
            $schema = json_decode($script->textContent, true, flags: JSON_THROW_ON_ERROR);
            $this->assertIsArray($schema);
            $this->assertSame('https://schema.org', $schema['@context'] ?? null);
        }
    }

    public function test_filters_product_names_and_preserves_query_in_language_switches(): void
    {
        $response = $this->get('/uz/catalog/cosmetics?q=AURORA');

        $response->assertSee('FOREVER LIFE Aurora')->assertDontSee('FOREVER LIFE Sunset')
            ->assertSee('noindex, follow')->assertSee('href="http://localhost/kk/catalog/cosmetics?q=AURORA"', false)
            ->assertSee('href="http://localhost/uz/catalog"', false);
    }

    public function test_category_query_redirects_to_its_indexable_category_url(): void
    {
        $this->get('/ru/catalog?type=perfumery&q=FOREVER')->assertStatus(301)
            ->assertRedirectToRoute('website.category', ['locale' => 'ru', 'type' => 'perfumery', 'q' => 'FOREVER']);
    }

    public function test_shows_an_empty_state_and_escapes_a_search_query(): void
    {
        $this->get('/ru/catalog?q='.urlencode('<script>alert(1)</script>'))
            ->assertSee('По вашему запросу ничего не найдено')->assertSee('&lt;script&gt;alert(1)&lt;/script&gt;', false)
            ->assertDontSee('<script>alert(1)</script>', false)->assertSee('noindex, follow');
    }

    public function test_second_catalog_page_keeps_unique_products_and_is_not_indexable(): void
    {
        $this->get('/kk/catalog?page=2')->assertSee('FOREVER W116')->assertDontSee('FOREVER LIFE Silk Face')->assertSee('noindex, follow')
            ->assertSee('rel="canonical" href="http://localhost/kk/catalog"', false);
    }

    public static function invalidCatalogQueries(): array
    {
        return [['q[]=Aurora'], ['type[]=cosmetics'], ['type=unknown'], ['page=0'], ['page=9999'], ['q='.str_repeat('x', 121)]];
    }

    #[DataProvider('invalidCatalogQueries')]
    public function test_returns_404_for_invalid_filter_parameters(string $query): void
    {
        $this->get('/ru/catalog?'.$query)->assertNotFound();
    }

    public function test_product_preserves_ingredients_certificates_and_gallery_without_invented_offers(): void
    {
        $this->get('/ru/products/forever-life-silk-face')->assertSee('Sodium Lauroyl Sarcosinate')->assertSee('Состав (на русском)')
            ->assertSee('100 мл')->assertSee('data-gallery', false)->assertSee('Открыть сертификат 1 (PDF)')
            ->assertDontSee('"offers"', false)->assertDontSee('"aggregateRating"', false);
    }

    public static function oldUrls(): array
    {
        return [
            ['/about/', 'website.page', ['locale' => 'ru', 'page' => 'about']],
            ['/uz/shop', 'website.catalog', ['locale' => 'uz']],
            ['/product/forever-life-silk-face/', 'website.product', ['locale' => 'ru', 'slug' => 'forever-life-silk-face']],
            ['/2025/12/01/'.rawurlencode('привет-мир').'/', 'website.article', ['locale' => 'ru', 'slug' => 'synchronization-vol-4']],
            ['/my-account/', 'login', []],
            ['/?page_id=147', 'website.page', ['locale' => 'uz', 'page' => 'about']],
        ];
    }

    #[DataProvider('oldUrls')]
    public function test_permanently_redirects_wordpress_urls(string $path, string $route, array $parameters): void
    {
        $this->get($path)->assertStatus(301)->assertRedirectToRoute($route, $parameters);
    }

    public function test_redirects_old_horizontal_sections_to_vertical_homepage_anchors(): void
    {
        $this->get('/?fl=4')->assertStatus(302)->assertRedirect('http://localhost/uz#process');
    }

    public function test_preserves_wordpress_product_type_and_search_filters_in_redirects(): void
    {
        $this->get('/shop?q=Aurora&product_type=cosmetics')->assertStatus(302)
            ->assertRedirectToRoute('website.catalog', ['locale' => 'uz', 'q' => 'Aurora', 'type' => 'cosmetics']);
    }

    public function test_each_indexable_page_has_a_unique_title_and_description_in_each_language(): void
    {
        $titles = [];
        $descriptions = [];
        foreach (self::publicPages() as [$locale, $path]) {
            $response = $this->get('/'.$locale.$path)->assertOk();
            $document = new \DOMDocument;
            @$document->loadHTML($response->getContent());
            $xpath = new \DOMXPath($document);
            $title = $xpath->evaluate('string(//title)');
            $description = $xpath->evaluate('string(//meta[@name="description"]/@content)');
            $this->assertNotSame('', $title);
            $this->assertNotSame('', $description);
            $this->assertNotContains($title, $titles[$locale] ?? [], '/'.$locale.$path);
            $this->assertNotContains($description, $descriptions[$locale] ?? [], '/'.$locale.$path);
            $titles[$locale][] = $title;
            $descriptions[$locale][] = $description;
        }
    }

    public function test_sitemap_has_all_99_localized_pages_and_reciprocal_language_links(): void
    {
        $response = $this->get('/sitemap.xml');

        $response->assertOk()->assertHeader('Content-Type', 'application/xml; charset=UTF-8');
        $xml = simplexml_load_string($response->getContent());
        $this->assertNotFalse($xml);
        $xml->registerXPathNamespace('s', 'http://www.sitemaps.org/schemas/sitemap/0.9');
        $xml->registerXPathNamespace('xhtml', 'http://www.w3.org/1999/xhtml');
        $this->assertCount(99, $xml->xpath('//s:url'));
        $this->assertCount(396, $xml->xpath('//xhtml:link'));
        $response->assertSee('/uz/products/airia')->assertSee('/ru/blog/tashkent-office-schedule')->assertDontSee('/office')->assertDontSee('?q=');
    }

    public function test_legacy_certificate_urls_redirect_to_preserved_local_pdf_files(): void
    {
        $path = 'wp-content/uploads/2026/02/Cert_Guangzhou-Baiyunshan-Jingxiutang.pdf';
        $target = config('website.media_redirects')[$path];

        $this->get('/'.$path)->assertStatus(301)->assertRedirect('http://localhost'.$target);
        $this->assertFileExists(public_path(ltrim($target, '/')));
        $this->assertSame('%PDF-', substr(file_get_contents(public_path(ltrim($target, '/'))), 0, 5));
    }

    public function test_unknown_legacy_media_paths_return_404(): void
    {
        $this->get('/wp-content/uploads/unknown.pdf')->assertNotFound();
    }

    public function test_robots_identifies_the_sitemap_and_protects_private_routes(): void
    {
        $this->get('/robots.txt')->assertOk()->assertSee('Sitemap: http://localhost/sitemap.xml')->assertSee('Disallow: /office')->assertSee('Disallow: /api/');
    }

    public static function missingPages(): array
    {
        return [['/uz/does-not-exist'], ['/ru/products/no-such-product'], ['/kk/blog/no-such-article']];
    }

    #[DataProvider('missingPages')]
    public function test_missing_public_pages_return_a_non_indexable_404(string $path): void
    {
        $this->get($path)->assertNotFound()->assertSee('noindex, follow');
    }

    public function test_an_unsupported_locale_returns_404(): void
    {
        $this->get('/en/catalog')->assertNotFound();
    }

    public function test_public_locale_does_not_change_a_partners_saved_language(): void
    {
        $this->withSession(['locale' => 'ru'])->get('/kk')->assertHeader('Content-Language', 'kk')->assertSessionHas('locale', 'ru');
    }

    public function test_public_pages_support_conditional_requests_without_session_cookies(): void
    {
        $response = $this->get('/uz');
        $response->assertHeaderMissing('Set-Cookie');

        $this->withHeaders(['If-None-Match' => $response->headers->get('ETag')])->get('/uz')->assertStatus(304);
    }

    public function test_partner_cabinet_remains_protected_by_authentication(): void
    {
        $this->get('/office')->assertRedirectToRoute('login');
    }
}
