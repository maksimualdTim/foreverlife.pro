<?php

declare(strict_types=1);

namespace App\Services;

final class WebsiteContent
{
    /** @return array<string, array<string, mixed>> */
    public function products(string $locale): array
    {
        $translations = trans('website.products', [], $locale);
        $products = [];

        foreach (config('website.products') as $slug => $product) {
            $products[$slug] = [...$product, ...$translations[$product['id']], 'slug' => $slug];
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
            'description' => mb_substr(preg_replace('/\s+/u', ' ', $description), 0, 180),
            'canonical' => $alternates[$locale],
            'alternates' => $alternates,
            'image' => asset(($image ?? config('website.media.hero'))['src']),
            'noindex' => $noindex,
        ];
    }
}
