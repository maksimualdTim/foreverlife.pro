<x-website.layout :locale="$locale" :seo="$seo" :breadcrumbs="$breadcrumbs">
<section class="site-container shopping-page" data-storefront="cart">
    <div class="shopping-heading"><div><p class="eyebrow">Forever Life</p><h1>{{ __('commerce.cart') }}</h1></div><a href="{{ route('website.catalog', ['locale' => $locale]) }}">{{ __('commerce.continueShopping') }} ↗</a></div>
    <x-website.commerce-feedback/>
    @if (!count($quote['lines']))
        <div class="shopping-empty"><h2>{{ __('commerce.emptyCart') }}</h2><p>{{ __('commerce.emptyHint') }}</p><a class="button" href="{{ route('website.catalog', ['locale' => $locale]) }}">{{ __('commerce.catalog') }} →</a></div>
    @else
    <div class="shopping-grid">
        <div class="cart-lines">
        @foreach ($quote['lines'] as $line)
            <article class="cart-line" data-cart-item>
                <x-website.shopping-image :src="$line['image']" :name="$line['name']" class="cart-preview"/>
                <div class="cart-copy"><p class="eyebrow">{{ __('commerce.'.$line['type']) }}</p><h2>{{ $line['name'] }}</h2>
                    @if ($line['available'])
                    <p class="cart-unit"><x-website.amount :value="$line['original_price']" :currency="$quote['currency']"/> <span>· {{ $line['pv'] }} PV / 1</span></p>
                    @if ($line['type'] !== 'product_purchase')
                        <ul class="cart-composition">@foreach ($line['contents'] as $content)<li>{{ $content['name'] }} × {{ $content['quantity'] }}</li>@endforeach</ul>
                    @endif
                    @else <p class="shopping-error-text">{{ $line['error'] }}</p>@endif
                    <div class="cart-controls">
                        @if ($line['type'] === 'product_purchase')
                        <form method="post" action="{{ route('store.cart.update', ['locale' => $locale, 'item' => $line['cart_id']]) }}" class="quantity-control" data-quantity-control>
                            @csrf @method('PATCH')
                            <button type="button" data-quantity-delta="-1" aria-label="− {{ __('commerce.quantity') }}">−</button>
                            <input type="number" name="quantity" min="1" max="10000" value="{{ $line['quantity'] }}" aria-label="{{ __('commerce.quantity') }}">
                            <button type="button" data-quantity-delta="1" aria-label="+ {{ __('commerce.quantity') }}">+</button>
                            <noscript><button type="submit">{{ __('commerce.choose') }}</button></noscript>
                        </form>
                        @else<span class="text-sm text-muted">{{ __('commerce.quantity') }}: {{ $line['quantity'] }}</span>@endif
                        <form method="post" action="{{ route('store.cart.update', ['locale' => $locale, 'item' => $line['cart_id']]) }}">@csrf @method('PATCH')<input type="hidden" name="quantity" value="0"><button type="submit" class="shopping-text-button">{{ __('commerce.remove') }}</button></form>
                    </div>
                </div>
                @if ($line['available'])<div class="cart-subtotal"><strong><x-website.amount :value="$line['original_line_total']" :currency="$quote['currency']"/></strong><span>{{ __('commerce.linePv') }}: {{ $line['line_pv'] }}</span></div>@endif
            </article>
        @endforeach
        </div>
        <aside class="shopping-summary"><p class="eyebrow">{{ __('commerce.summary') }}</p><dl><div><dt>{{ __('commerce.items') }}</dt><dd>{{ $quote['quantity'] }}</dd></div><div><dt>{{ __('commerce.nominalPv') }}</dt><dd>{{ $quote['pv'] }} PV</dd></div><div><dt>{{ __('commerce.originalAmount') }}</dt><dd><x-website.amount :value="$quote['original_total']" :currency="$quote['currency']"/></dd></div><div class="shopping-grand-total"><dt>{{ __('commerce.total') }}</dt><dd><x-website.amount :value="$quote['total']"/> {{ __('commerce.units') }}</dd></div></dl><p class="shopping-fine-print">{{ __('commerce.cartPvRule') }}</p>
        @if ($quote['available'])<a class="button" href="{{ route('store.checkout', ['locale' => $locale]) }}">{{ __('commerce.checkout') }} →</a>@else<p class="shopping-error-text">{{ __('commerce.cartUnavailable') }}</p>@endif
        </aside>
    </div>
    @endif
</section>
</x-website.layout>
