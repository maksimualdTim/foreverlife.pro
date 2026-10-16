@props(['product'])
@php
    $locale = request()->route('locale') ?? 'ru';
    $isPackage = ($product['kind'] ?? '') === 'package_purchase';
    $payload = $isPackage ? ['type' => 'package_purchase', 'package_id' => $product['id']] : ['type' => 'product_purchase', 'product_id' => $product['id']];
@endphp
<div {{ $attributes->merge(['class' => 'product-actions']) }}>
    @foreach (['cart' => 'add_to_cart', 'favorites' => 'add_to_favorites'] as $action => $label)
        <a @class(['icon-link', 'is-favorite' => $action === 'favorites' && ($product['favorited'] ?? false)])
           @if($action === 'favorites') role="button" data-favorite-key="{{ $isPackage ? 'package' : 'product' }}:{{ $product['id'] }}" aria-pressed="{{ ($product['favorited'] ?? false) ? 'true' : 'false' }}" @endif
           href="{{ $isPackage && $action === 'cart' ? route('website.package', ['locale' => $locale, 'package' => $product['slug']]) : route('store.intent', ['locale' => $locale, 'action' => $action, ...$payload]) }}"
           @if (! $isPackage || $action === 'favorites') data-account-action="{{ $action }}" data-shopping-payload="{{ json_encode($payload) }}" @endif
           data-product-name="{{ $product['name'] }}"
           aria-label="{{ __('website.shop_ui.' . $label) }} · {{ $product['name'] }}" title="{{ __('website.shop_ui.' . $label) }}">
            <x-website.icon :name="$action"/>
        </a>
    @endforeach
</div>
