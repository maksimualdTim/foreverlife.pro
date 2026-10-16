<x-website.layout :locale="$locale" :seo="$seo" :breadcrumbs="$breadcrumbs">
    <section class="site-container product-detail" data-storefront="package">
        <div class="product-gallery"><div class="product-main-frame"><x-website.shopping-image :src="$variant?->image_path ? Storage::disk('public')->url($variant->image_path) : ($product['images'][0]['src'] ?? null)" :name="$package->name"/></div>
            @if ($variant)<div class="package-included-images">@foreach ($variant->products as $included)<x-website.shopping-image :src="$included->gallery[0]['src'] ?? null" :name="$included->translations[$locale]['name'] ?? $included->slug"/>@endforeach</div>@endif
        </div>
        <div class="product-introduction"><span class="program-badge">{{ __('commerce.program') }} {{ $package->program }}</span><h1>{{ $package->name }}</h1><p class="text-lg text-muted">{{ $package->description }}</p><x-website.product-pricing :product="$product"/>
            <p class="mt-4">{{ __('commerce.duration') }}: <strong>{{ $package->activity_periods }} {{ __('commerce.periods') }}</strong></p>
            <form method="get" action="{{ route('website.package', ['locale' => $locale, 'package' => $package->slug]) }}" class="package-variant-form"><x-website.select id="package-variant" name="variant" :label="__('commerce.variant')" :value="$variant?->id ?? ''" :options="$package->variants->pluck('name', 'id')->all()" :select-attributes="['data-variant-select' => true]"/><noscript><button type="submit" class="shopping-text-button">{{ __('commerce.choose') }}</button></noscript></form>
            @if ($variant)
                <h2 class="mt-7 text-xl font-medium">{{ __('commerce.included') }} · {{ $variant->name }}</h2><ul class="package-contents">@foreach ($variant->products as $included)<li><x-website.shopping-image :src="$included->gallery[0]['src'] ?? null" :name="$included->translations[$locale]['name'] ?? $included->slug"/><span>{{ $included->translations[$locale]['name'] ?? $included->slug }}</span><strong>× {{ $included->pivot->quantity }}</strong></li>@endforeach</ul>
                @php($payload = ['type' => 'package_purchase', 'package_variant_id' => $variant->id, 'quantity' => 1])
                <div class="package-actions"><a class="button" href="{{ route('store.intent', ['locale' => $locale, 'action' => 'cart', ...$payload]) }}" data-account-action="cart" data-shopping-payload="{{ json_encode($payload) }}">{{ __('website.shop_ui.add_to_cart') }} →</a><a class="icon-link" role="button" data-product-name="{{ $package->name }}" data-favorite-key="package:{{ $package->id }}" aria-pressed="false" aria-label="{{ __('commerce.favorites') }}" href="{{ route('store.intent', ['locale' => $locale, 'action' => 'favorites', 'type' => 'package_purchase', 'package_id' => $package->id]) }}" data-account-action="favorites" data-shopping-payload="{{ json_encode(['type' => 'package_purchase', 'package_id' => $package->id]) }}"><x-website.icon name="favorites"/></a></div>
            @else<p class="shopping-error-text">{{ __('commerce.packageUnavailable') }}</p>@endif
            <div class="package-benefits"><h2>{{ __('commerce.benefits') }}</h2><p>{{ __('commerce.packageBenefits') }}</p><p>{{ __('commerce.giftRule') }}</p></div>
            @if ($package->program === 'C')<a class="shopping-upgrade-link" href="{{ route('store.upgrades', ['locale' => $locale, 'package' => $package->slug]) }}">{{ __('commerce.upgradeDiscover') }} ↗</a>@endif
        </div>
    </section>
</x-website.layout>
