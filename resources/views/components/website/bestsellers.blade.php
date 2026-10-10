@props(['products', 'locale', 'text', 'type'])
<section class="site-container section-space">
    <div class="section-heading-row">
        <x-website.section-heading
            :label="__('website.experience.collection')"
            :title="__('website.experience.bestsellers')"
            :text="$text"
        />
        <a class="text-link" href="{{ route('website.category', ['locale' => $locale, 'type' => $type]) }}">
            {{ __('website.experience.all_products') }} ↗
        </a>
    </div>
    <div class="bestseller-grid">
        @foreach ($products as $product)
            <x-website.product-card :product="$product" :locale="$locale"/>
        @endforeach
    </div>
</section>
