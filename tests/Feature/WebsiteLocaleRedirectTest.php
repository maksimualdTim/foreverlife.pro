<?php

declare(strict_types=1);

namespace Tests\Feature;

use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

final class WebsiteLocaleRedirectTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->app['url']->forceRootUrl('http://localhost');
        $this->withoutVite();
    }

    public static function entryPoints(): array
    {
        return [
            'home' => ['/', 'website.home'],
            'catalog' => ['/catalog', 'website.catalog'],
            'shop' => ['/shop', 'website.catalog'],
        ];
    }

    public static function localizedEntryPoints(): array
    {
        $cases = [];
        foreach (self::entryPoints() as $name => [$path, $route]) {
            foreach (['uz', 'ru', 'kk'] as $locale) {
                $cases[$name.' '.$locale] = [$path, $route, $locale];
            }
        }

        return $cases;
    }

    #[DataProvider('localizedEntryPoints')]
    public function test_session_language_takes_priority_over_the_language_cookie(string $path, string $route, string $locale): void
    {
        $this->withSession(['locale' => $locale])->withCookie('locale', 'ru');

        $response = $this->get($path);

        $response->assertStatus(302)->assertRedirectToRoute($route, ['locale' => $locale])
            ->assertHeader('Cache-Control', 'max-age=0, no-store, private')
            ->assertHeader('Vary', 'Cookie');
    }

    #[DataProvider('localizedEntryPoints')]
    public function test_language_cookie_is_used_without_a_saved_session_language(string $path, string $route, string $locale): void
    {
        $this->withCookie('locale', $locale);

        $response = $this->get($path);

        $response->assertStatus(302)->assertRedirectToRoute($route, ['locale' => $locale]);
    }

    #[DataProvider('localizedEntryPoints')]
    public function test_website_default_language_is_used_without_a_language_preference(string $path, string $route, string $locale): void
    {
        config(['website.default_locale' => $locale]);

        $response = $this->get($path);

        $response->assertStatus(302)->assertRedirectToRoute($route, ['locale' => $locale]);
    }

    #[DataProvider('entryPoints')]
    public function test_invalid_session_language_falls_back_to_a_supported_cookie(string $path, string $route): void
    {
        $this->withSession(['locale' => ['ru']])->withCookie('locale', 'kk');

        $response = $this->get($path);

        $response->assertRedirectToRoute($route, ['locale' => 'kk']);
    }

    #[DataProvider('entryPoints')]
    public function test_unsupported_preferences_fall_back_to_the_website_default(string $path, string $route): void
    {
        config(['website.default_locale' => 'uz']);
        $this->withSession(['locale' => 'en'])->withCookie('locale', '../ru');

        $response = $this->get($path);

        $response->assertRedirectToRoute($route, ['locale' => 'uz']);
    }

    public static function catalogEntryPoints(): array
    {
        return ['catalog' => ['/catalog'], 'shop' => ['/shop']];
    }

    #[DataProvider('catalogEntryPoints')]
    public function test_catalog_redirects_preserve_search_category_and_page(string $path): void
    {
        $this->withSession(['locale' => 'kk']);

        $response = $this->get($path.'?q=Aurora&type=cosmetics&page=2');

        $response->assertRedirectToRoute('website.catalog', [
            'locale' => 'kk', 'q' => 'Aurora', 'type' => 'cosmetics', 'page' => '2',
        ]);
    }

    public static function locales(): array
    {
        return ['Uzbek' => ['uz'], 'Russian' => ['ru'], 'Kazakh' => ['kk']];
    }

    #[DataProvider('locales')]
    public function test_localized_shop_aliases_keep_the_url_language_and_legacy_filters(string $locale): void
    {
        $this->withSession(['locale' => 'ru']);

        $response = $this->get('/'.$locale.'/shop?q=Aurora&product_type=cosmetics');

        $response->assertStatus(301)->assertRedirectToRoute('website.catalog', [
            'locale' => $locale, 'q' => 'Aurora', 'type' => 'cosmetics',
        ])->assertSessionHas('locale', 'ru');
    }

    #[DataProvider('locales')]
    public function test_catalog_navigation_and_search_forms_keep_the_url_language(string $locale): void
    {
        $this->withSession(['locale' => 'ru']);

        $response = $this->get('/'.$locale.'/catalog');

        $response->assertOk()->assertHeaderMissing('Set-Cookie')
            ->assertHeader('Cache-Control', 'max-age=0, public');
        $document = new \DOMDocument;
        @$document->loadHTML($response->getContent());
        $xpath = new \DOMXPath($document);
        $attributes = $xpath->query('//a[not(@hreflang) and contains(@href, "/catalog")]/@href | //form[contains(@action, "/catalog")]/@action');
        $this->assertNotSame(0, $attributes->length);
        foreach ($attributes as $attribute) {
            $path = parse_url($attribute->nodeValue, PHP_URL_PATH);
            $this->assertSame($locale, explode('/', $path)[1]);
        }
    }
}
