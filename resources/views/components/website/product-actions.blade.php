@props(['product'])
<div {{ $attributes->merge(['class' => 'product-actions']) }}>
    @foreach (['cart' => 'add_to_cart', 'favorites' => 'add_to_favorites'] as $action => $label)
        <a
            class="icon-link"
            href="{{ route('login') }}"
            data-account-action="{{ $action }}"
            data-product-name="{{ $product['name'] }}"
            aria-label="{{ __('website.shop_ui.' . $label) }} · {{ $product['name'] }}"
            title="{{ __('website.shop_ui.' . $label) }}"
        >
            <x-website.icon :name="$action"/>
        </a>
    @endforeach
</div>
