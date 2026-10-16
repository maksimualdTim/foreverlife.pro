<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Package;
use App\Models\PaymentSetting;
use App\Models\Product;
use Illuminate\Support\Facades\Storage;

final class WebsiteContent
{
    public function __construct(private readonly StorefrontPricing $pricing) {}

    /** @return array<string, array<string, mixed>> */
    public function packages(string $locale): array
    {
        $cards = [];
        $settings = PaymentSetting::findOrFail(1);
        foreach (Package::with(['variants' => fn ($query) => $query->where('is_active', true)->with('products.regions')])->where('is_active', true)->orderBy('id')->get() as $package) {
            $regions = [];
            foreach (['uz' => 'UZ', 'kk' => 'KZ'] as $region => $market) {
                $available = isset($package->prices[$market]) && $package->variants->contains(fn ($variant): bool => $variant->products->isNotEmpty() && $variant->products->every(function ($product) use ($region): bool {
                    $offer = $product->regions->firstWhere('region', $region);

                    return $offer !== null && $offer->stock >= $product->pivot->quantity;
                }));
                $regions[$region] = ['price' => $this->pricing->display($package->prices[$market] ?? '0.00', $market, $settings), 'pv' => $package->pv, 'stock' => $available ? 1 : 0];
            }
            $images = $package->image_path === null ? ($package->variants->first()?->products->first()?->gallery ?? []) : [['src' => Storage::disk('public')->url($package->image_path), 'width' => 900, 'height' => 900]];
            $cards[$package->slug] = ['id' => $package->id, 'slug' => $package->slug, 'kind' => 'package_purchase', 'sku' => 'PACKAGE-'.$package->id,
                'type' => 'packages', 'category' => __('commerce.packages', [], $locale), 'name' => $package->name, 'subtitle' => $package->program.' · '.$package->activity_periods.' '.__('commerce.periods', [], $locale),
                'card' => $package->program, 'description' => $package->description ?? '', 'images' => $images ?: [['src' => config('website.media.logo.src'), 'width' => 900, 'height' => 900]], 'regions' => $regions,
                'program' => $package->program, 'variant_count' => $package->variants->count()];
        }

        return $cards;
    }

    /** @return array<string, array<string, mixed>> */
    public function products(string $locale): array
    {
        $products = [];
        $settings = PaymentSetting::findOrFail(1);
        foreach (Product::query()->with('regions')->orderBy('id')->get() as $product) {
            $translation = $product->translations[$locale];
            $products[$product->slug] = [
                'id' => $product->id,
                'slug' => $product->slug,
                'sku' => $product->sku,
                'type' => $product->category_key,
                'category' => $translation['category'],
                'name' => $translation['name'],
                'subtitle' => $translation['product_type'],
                'card' => $translation['product_type'],
                'description' => $translation['short_description'],
                'sections' => $translation['details'],
                'images' => $product->gallery,
                'regions' => $product->regions->mapWithKeys(fn ($offer): array => [$offer->region => [...$offer->toArray(), 'price' => $this->pricing->display($offer->price, $offer->region === 'kk' ? 'KZ' : 'UZ', $settings)]])->all(),
            ];
        }

        return $products;
    }

    /** @return array<string, array<string, mixed>> */
    public function articles(string $locale): array
    {
        $translations = trans('website.articles', [], $locale);
        $articles = [];

        foreach (config('website.articles') as $slug => $article) {
            $articles[$slug] = [...$article, ...$translations[$article['id']], 'slug' => $slug];
        }

        return array_reverse($articles, true);
    }

    /**
     * @param  array<string, string>  $parameters
     * @param  array{src: string, srcset?: string, width?: int, height?: int}|null  $image
     * @return array{title: string, description: string, canonical: string, alternates: array<string, string>, image: string, noindex: bool}
     */
    public function seo(string $locale, string $route, array $parameters, string $title, string $description, ?array $image = null, bool $noindex = false): array
    {
        $alternates = [];

        foreach (config('website.locales') as $language) {
            $alternates[$language] = route($route, ['locale' => $language, ...$parameters]);
        }

        return [
            'title' => $title.' — Forever Life',
            'description' => mb_substr(preg_replace('/\s+/u', ' ', strip_tags($description)), 0, 180),
            'canonical' => $alternates[$locale],
            'alternates' => $alternates,
            'image' => asset(($image ?? config('website.media.hero'))['src']),
            'noindex' => $noindex,
        ];
    }
}
