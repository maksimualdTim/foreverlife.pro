@props(['product', 'locale', 'eager' => false])
<article class="product-card group" data-tilt>
    <div class="product-card-media">
        <a
            href="{{ route('website.product', ['locale' => $locale, 'slug' => $product['slug']]) }}"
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
        <p class="eyebrow">
            {{ $product['category'] }}
        </p>
        <h3>
            <a href="{{ route('website.product', ['locale' => $locale, 'slug' => $product['slug']]) }}">
                {{ $product['name'] }}
            </a>
        </h3>
        <p class="text-sm text-muted">
            {{ $product['subtitle'] }}
        </p>
        <x-website.product-pricing :product="$product"/>
    </div>
</article>
