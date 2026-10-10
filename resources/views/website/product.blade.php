<x-website.layout :locale="$locale" :seo="$seo" :breadcrumbs="$breadcrumbs">
    <x-slot:schema>
        @php
            $schema = [
                '@context' => 'https://schema.org',
                '@type' => 'Product',
                'name' => $product['name'],
                'description' => $product['description'],
                'image' => array_map(
                    fn(array $image): string => asset($image['src']),
                    $product['images'],
                ),
                'brand' => ['@type' => 'Brand', 'name' => 'Forever Life'],
                'category' => __('website.types.' . $product['type']),
                'url' => $seo['canonical'],
            ];
            if ($product['sku'] !== '') {
                $schema['sku'] = $product['sku'];
            }
            $schemaFlags = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
                | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;
        @endphp
        <script type="application/ld+json">{!! json_encode($schema, $schemaFlags) !!}</script>
    </x-slot:schema>
    <section class="site-container product-detail">
        <div data-gallery class="product-gallery">
            <div class="product-main-frame">
                <x-website.image
                    :media="$product['images'][0]"
                    :alt="$product['name'] . ' · ' . $product['subtitle']"
                    :eager="true"
                    sizes="(min-width: 1024px) 50vw, 100vw"
                    data-gallery-main
                />
                @if (count($product['images']) > 1)
                    <div class="product-gallery-controls" data-gallery-controls hidden>
                        <button
                            type="button"
                            class="circle-button"
                            data-gallery-prev
                            aria-label="{{ __('website.experience.previous') }}"
                        >
                            ←
                        </button>
                        <button
                            type="button"
                            class="circle-button"
                            data-gallery-next
                            aria-label="{{ __('website.experience.next') }}"
                        >
                            →
                        </button>
                    </div>
                @endif
            </div>
            @if (count($product['images']) > 1)
                <div class="product-thumbnails" role="group" aria-label="{{ __('website.gallery') }}">
                    @foreach ($product['images'] as $image)
                        <button
                            type="button"
                            class="gallery-thumbnail"
                            data-image="{{ $image['src'] }}"
                            data-srcset="{{ $image['srcset'] }}"
                            data-alt="{{ $product['name'] . ' · ' . __('website.image', ['number' => $loop->iteration]) }}"
                            aria-label="{{ __('website.image', ['number' => $loop->iteration]) }}"
                            aria-pressed="{{ $loop->first ? 'true' : 'false' }}"
                        >
                            <x-website.image :media="$image" alt="" sizes="80px"/>
                        </button>
                    @endforeach
                </div>
                <noscript>
                    <div class="grid grid-cols-2 gap-4">
                        @foreach (array_slice($product['images'], 1) as $image)
                            <x-website.image :media="$image" :alt="$product['name']"/>
                        @endforeach
                    </div>
                </noscript>
            @endif
        </div>
        <div class="product-introduction">
            <a
                class="eyebrow"
                href="{{ route('website.category', ['locale' => $locale, 'type' => $product['type']]) }}"
            >
                {{ __('website.types.' . $product['type']) }}
            </a>
            <h1>
                {{ $product['name'] }}
            </h1>
            <p class="text-xl text-muted">
                {{ $product['subtitle'] }}
            </p>
            <p class="product-description">
                {{ $product['description'] }}
            </p>
            <x-website.product-actions :product="$product" class="product-detail-actions"/>
            <a class="button" href="{{ route('website.page', ['locale' => $locale, 'page' => 'contacts']) }}">
                {{ __('website.nav.contacts') }} ↗
            </a>
            <div class="product-intro-rule">
                <a class="text-link" href="#product-information">
                    {{ __('website.experience.product_info') }} ↓
                </a>
                <p class="mt-6 text-[10px] tracking-[.2em] text-muted">
                    FOREVER LIFE /
                    {{ __('website.experience.collection') }}
                </p>
            </div>
        </div>
    </section>

    <section id="product-information" class="product-info-section">
        <div class="site-container section-space">
            <x-website.section-heading
                :label="__('website.experience.product_info')"
                :title="__('website.experience.details')"
            />
            <div class="product-tabs" data-product-tabs>
                <nav
                    class="product-tab-list"
                    data-tab-list
                    aria-label="{{ __('website.experience.product_info') }}"
                >
                    @foreach ($product['sections'] as $section)
                        <a href="#product-panel-{{ $loop->index }}">
                            {{ $section['title'] }}
                        </a>
                    @endforeach
                </nav>
                <div class="product-panels" data-tab-panels>
                    @foreach ($product['sections'] as $section)
                        <section id="product-panel-{{ $loop->index }}" class="product-panel" data-tab-panel>
                            <h3>
                                {{ $section['title'] }}
                            </h3>
                            <div class="prose-content">
                                @foreach (explode("\n", $section['text']) as $paragraph)
                                    @if (trim($paragraph) !== '')
                                        <p>
                                            {{ $paragraph }}
                                        </p>
                                    @endif
                                @endforeach
                                @foreach ($section['links'] as $link)
                                    <p>
                                        <a class="text-link" href="{{ $link }}" target="_blank" rel="noopener">
                                            {{ __('website.certificate', ['number' => $loop->iteration]) }}
                                            ↗
                                        </a>
                                    </p>
                                @endforeach
                            </div>
                        </section>
                    @endforeach
                </div>
            </div>
        </div>
    </section>

    <section class="site-container section-space">
        <div class="section-heading-row">
            <x-website.section-heading
                :label="__('website.experience.collection')"
                :title="__('website.related')"
            />
            <a class="text-link" href="{{ route('website.catalog', ['locale' => $locale]) }}">
                {{ __('website.experience.all_products') }}
                ↗
            </a>
        </div>
        <div class="product-grid">
            @foreach ($related as $relatedProduct)
                <x-website.product-card :product="$relatedProduct" :locale="$locale"/>
            @endforeach
        </div>
    </section>
</x-website.layout>
