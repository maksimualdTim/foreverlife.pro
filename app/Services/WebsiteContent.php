<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Product;

final class WebsiteContent
{
    /** @return array<string, array<string, mixed>> */
    public function products(string $locale): array
    {
        $products = [];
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
                'regions' => $product->regions->keyBy('region')->toArray(),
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
