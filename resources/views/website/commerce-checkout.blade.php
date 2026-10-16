<x-website.layout :locale="$locale" :seo="$seo" :breadcrumbs="$breadcrumbs">
<section class="site-container shopping-page" data-storefront="checkout">
    <div class="shopping-heading"><h1>{{ __('commerce.checkout') }}</h1><a href="{{ route('store.cart', ['locale' => $locale]) }}">← {{ __('commerce.cart') }}</a></div><x-website.commerce-feedback/>
    <form method="post" action="{{ route('store.checkout.store', ['locale' => $locale]) }}" class="shopping-grid" data-checkout-form>
        @csrf<input type="hidden" name="idempotency_key" value="{{ old('idempotency_key', $idempotencyKey) }}">
        <div class="checkout-sections">
            <fieldset class="checkout-section"><legend>01 · {{ __('commerce.payment') }}</legend>
                @foreach ($wallets as $wallet => $balance)
                <label class="checkout-choice"><input type="radio" name="wallet" value="{{ $wallet }}" @checked(old('wallet', 'regular_balance') === $wallet) @disabled($wallet === 'gift_balance' && $quote['has_upgrade'])><span><strong>{{ __('commerce.'.$wallet) }}</strong><small><x-website.amount :value="$balance"/> {{ __('commerce.units') }}</small></span></label>
                @endforeach
                <p class="shopping-fine-print">{{ $quote['has_upgrade'] ? __('commerce.upgradeRegularOnly') : __('commerce.giftRule') }}</p>
            </fieldset>
            <fieldset class="checkout-section"><legend>02 · {{ __('commerce.deliveryMethod') }}</legend>
                <div class="checkout-delivery-options">@foreach (['office_pickup', 'delivery'] as $method)<label class="checkout-choice"><input type="radio" name="delivery_method" value="{{ $method }}" @checked(old('delivery_method', 'office_pickup') === $method)><span>{{ __('commerce.'.$method) }}</span></label>@endforeach</div>
                <label class="shopping-field">{{ __('commerce.region') }}<select name="region_id" required data-region-select><option value="">{{ __('commerce.choose') }}</option>@foreach ($regions as $region)<option value="{{ $region->id }}" @selected((string)old('region_id') === (string)$region->id)>{{ $region->name }}</option>@endforeach</select></label>
                <div data-delivery-fields>
                    <label class="shopping-field">{{ __('commerce.district') }}<select name="district_id" data-district-select><option value="">{{ __('commerce.choose') }}</option>@foreach ($regions as $region)@foreach ($region->districts as $district)<option value="{{ $district->id }}" data-region="{{ $region->id }}" @selected((string)old('district_id') === (string)$district->id)>{{ $district->name }} · {{ $region->name }}</option>@endforeach @endforeach</select></label>
                    <label class="shopping-field">{{ __('commerce.address') }}<textarea name="address" maxlength="500" autocomplete="street-address">{{ old('address') }}</textarea></label>
                    <label class="shopping-field">{{ __('commerce.postalCode') }}<input name="postal_code" value="{{ old('postal_code') }}" maxlength="24" autocomplete="postal-code"></label>
                </div>
            </fieldset>
        </div>
        <aside class="shopping-summary"><p class="eyebrow">{{ __('commerce.summary') }}</p>
            <div class="checkout-products">@foreach ($quote['lines'] as $line)<div><x-website.shopping-image :src="$line['image']" :name="$line['name']"/><span>{{ $line['name'] }}<small>× {{ $line['quantity'] }}</small></span><strong><x-website.amount :value="$line['original_line_total']" :currency="$quote['currency']"/></strong></div>@endforeach</div>
            <dl><div><dt>{{ __('commerce.qualifyingPv') }}</dt><dd><span data-qualifying-pv data-nominal="{{ $quote['pv'] }}">{{ $quote['pv'] }}</span> PV</dd></div><div><dt>{{ __('commerce.rate') }}</dt><dd>{{ $quote['exchange_rate'] }} {{ $quote['currency'] }}</dd></div><div><dt>{{ __('commerce.originalAmount') }}</dt><dd><x-website.amount :value="$quote['original_total']" :currency="$quote['currency']"/></dd></div><div class="shopping-grand-total"><dt>{{ __('commerce.total') }}</dt><dd><x-website.amount :value="$quote['total']"/> {{ __('commerce.units') }}</dd></div></dl>
            <button type="submit" class="button" data-place-order>{{ __('commerce.confirmPurchase') }} →</button>
        </aside>
    </form>
</section>
</x-website.layout>
