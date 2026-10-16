<x-website.layout :locale="$locale" :seo="$seo" :breadcrumbs="$breadcrumbs">
<section class="site-container shopping-page" data-storefront="favorites">
    <div class="shopping-heading"><h1>{{ __('commerce.favorites') }}</h1><a href="{{ route('website.catalog', ['locale' => $locale]) }}">{{ __('commerce.catalog') }} ↗</a></div><x-website.commerce-feedback/>
    @if (!count($cards))<div class="shopping-empty"><h2>{{ __('commerce.emptyFavorites') }}</h2><p>{{ __('commerce.emptyHint') }}</p><a class="button" href="{{ route('website.catalog', ['locale' => $locale]) }}">{{ __('commerce.catalog') }} →</a></div>
    @else<div class="grid gap-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        @foreach ($cards as $card)<div data-favorite-card><x-website.product-card :product="$card" :locale="$locale"/>
            <form method="post" action="{{ route('store.favorites.store', ['locale' => $locale]) }}" class="mt-3">@csrf<input type="hidden" name="type" value="{{ $card['kind'] ?? 'product_purchase' }}"><input type="hidden" name="{{ ($card['kind'] ?? '') === 'package_purchase' ? 'package_id' : 'product_id' }}" value="{{ $card['id'] }}"><input type="hidden" name="favorite" value="0"><button class="shopping-text-button">{{ __('commerce.remove') }}</button></form>
        </div>@endforeach
    </div><div class="mt-8">{{ $favorites->links() }}</div>@endif
</section>
</x-website.layout>
