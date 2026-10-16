@props(['product', 'locale', 'eager' => false])
@php($isPackage = ($product['kind'] ?? '') === 'package_purchase')
@php($productUrl = $isPackage ? route('website.package', ['locale' => $locale, 'package' => $product['slug']]) : route('website.product', ['locale' => $locale, 'slug' => $product['slug']]))
<article @class(['product-card group', 'package-card' => $isPackage]) data-tilt>
    <div class="product-card-media">
        <a
            href="{{ $productUrl }}"
            class="product-picture"
            tabindex="-1"
            aria-hidden="true"
        >
            <x-website.image
                :media="$product['images'][0]"
                :alt="$product['name'] . ' · ' . $product['card']"
                :eager="$eager"
                sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            />
            <span class="product-picture-arrow" aria-hidden="true">
                ↗
            </span>
        </a>
        <x-website.product-actions :product="$product"/>
    </div>
    <div class="product-card-copy">
        @if ($isPackage)
            <span class="program-badge">{{ __('commerce.program') }} {{ $product['program'] }}</span>
        @endif
        <p class="eyebrow">
            {{ $product['category'] }}
        </p>
        <h3>
            <a href="{{ $productUrl }}">
                {{ $product['name'] }}
            </a>
        </h3>
        <p class="text-sm text-muted">
            {{ $product['subtitle'] }}
        </p>
        <x-website.product-pricing :product="$product"/>
        @if ($isPackage)
            <p class="mt-2 text-sm text-muted">{{ __('commerce.variants') }}: {{ $product['variant_count'] }}</p>
        @endif
    </div>
</article>
