@props(['product'])
<div class="product-pricing" aria-live="polite" aria-atomic="true">
    @foreach (['uz' => 'UZS', 'kk' => 'KZT'] as $region => $currency)
        @php($offer = $product['regions'][$region] ?? ['price' => '0.00', 'pv' => 0, 'stock' => 0])
        <div data-region-offer="{{ $region }}" @if ($region !== 'uz') hidden @endif>
            <p class="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                <span class="text-lg font-semibold tabular-nums"><x-website.amount :value="(string) $offer['price']" :currency="$currency"/></span>
                <span class="text-sm text-muted">{{ $offer['pv'] }} PV</span>
            </p>
            @if ($offer['stock'] === 0)
                <span class="mt-2 inline-block rounded-full bg-red-50 px-3 py-1 text-xs font-semibold text-red-800">{{ __('website.shop_ui.out_of_stock') }}</span>
            @endif
        </div>
    @endforeach
</div>
