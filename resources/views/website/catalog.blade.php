<x-website.layout :locale="$locale" :seo="$seo" :breadcrumbs="$breadcrumbs">
    <section class="site-container catalog-hero">
        <div>
            <p class="eyebrow">
                FOREVER LIFE / {{ __('website.experience.collection') }}
            </p>
            <h1 class="editorial-title">
                {{ $title }}
            </h1>
        </div>
        <p class="section-description">
            {{ __('website.catalog.description') }}
        </p>
    </section>

    <section class="catalog-tools">
        <div class="site-container">
            <form
                method="get"
                action="{{ route('website.catalog', ['locale' => $locale]) }}"
                class="catalog-form"
            >
                <label class="catalog-field" for="catalog-search">
                    <span>
                        {{ __('website.catalog.search') }}
                    </span>
                    <input
                        id="catalog-search"
                        name="q"
                        type="search"
                        maxlength="120"
                        value="{{ $query }}"
                        placeholder="{{ __('website.catalog.placeholder') }}"
                        class="search-input"
                    >
                </label>
                <x-website.select
                    id="catalog-category"
                    name="type"
                    :label="__('website.catalog.filter')"
                    :value="$selectedType"
                    :options="[
                        '' => __('website.catalog.all'),
                        'perfumery' => __('website.types.perfumery'),
                        'cosmetics' => __('website.types.cosmetics'),
                        'packages' => __('website.types.packages'),
                    ]"
                />
                <button type="submit" class="button sm:col-span-2 lg:col-span-1">
                    {{ __('website.catalog.apply') }}
                </button>
            </form>
            <nav class="catalog-categories" aria-label="{{ __('website.catalog.filter') }}">
                <a
                    class="category-pill"
                    href="{{ route('website.catalog', ['locale' => $locale, ...$query ? ['q' => $query] : []]) }}"
                    @if (!$selectedType) aria-current="page" @endif
                >
                    {{ __('website.catalog.all') }}
                </a>
                @foreach (['perfumery', 'cosmetics', 'packages'] as $category)
                    <a
                        class="category-pill"
                        href="{{ route('website.category', ['locale' => $locale, 'type' => $category, ...$query ? ['q' => $query] : []]) }}"
                        @if ($selectedType === $category) aria-current="page" @endif
                    >
                        {{ __('website.types.' . $category) }}
                    </a>
                @endforeach
            </nav>
        </div>
    </section>

    <section class="site-container pb-8">
        <div class="flex flex-wrap items-center justify-between gap-4">
            <p class="text-sm text-muted">
                {{ __('website.catalog.count', ['count' => $products->total()]) }}
            </p>
            <div class="flex flex-wrap items-center gap-3 text-sm">
                @if ($selectedType)
                    <span class="rounded-full bg-brand/10 px-4 py-2 text-brand">
                        {{ __('website.types.' . $selectedType) }}
                    </span>
                @endif
                @if ($query)
                    <span class="rounded-full bg-brand/10 px-4 py-2 text-brand">
                        {{ $query }}
                    </span>
                @endif
                @if ($selectedType || $query)
                    <a class="underline" href="{{ route('website.catalog', ['locale' => $locale]) }}">
                        {{ __('website.catalog.reset') }}
                    </a>
                @endif
            </div>
        </div>
    </section>

    <section class="site-container pb-24">
        @if ($products->count())
            <h2 class="sr-only">
                {{ __('website.catalog.title') }}
            </h2>
            <div class="grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                @foreach ($products as $product)
                    <x-website.product-card :product="$product" :locale="$locale" :eager="$loop->first"
                    />
                @endforeach
            </div>
        @else
            <div class="flex flex-col items-start gap-5 rounded-card bg-white p-8 sm:p-12">
                <h2 class="text-2xl font-medium">
                    {{ __('website.catalog.empty') }}
                </h2>
                <p class="text-muted">
                    {{ __('website.catalog.empty_text') }}
                </p>
                <a class="button" href="{{ route('website.catalog', ['locale' => $locale]) }}">
                    {{ __('website.catalog.reset') }}
                </a>
            </div>
        @endif
        @if ($products->hasPages())
            <nav
                aria-label="{{ __('website.catalog.pagination') }}"
                class="mt-12 flex flex-wrap items-center justify-center gap-3"
            >
                @if ($products->onFirstPage())
                    <span class="px-4 py-3 text-sm text-muted">
                        {{ __('website.catalog.previous') }}
                    </span>
                @else
                    <a class="button button-outline" rel="prev" href="{{ $products->previousPageUrl() }}">
                        {{ __('website.catalog.previous') }}
                    </a>
                @endif
                @foreach (range(1, $products->lastPage()) as $page)
                    <a
                        href="{{ $products->url($page) }}"
                        @if ($page === $products->currentPage()) aria-current="page" @endif
                        @class([
                            'grid size-12 place-items-center rounded-full border text-sm',
                            'border-brand bg-brand text-white' => $page === $products->currentPage(),
                            'border-line' => $page !== $products->currentPage(),
                        ])
                    >{{ $page }}
                    </a>
                @endforeach
                @if ($products->hasMorePages())
                    <a class="button button-outline" rel="next" href="{{ $products->nextPageUrl() }}">
                        {{ __('website.catalog.next') }}
                    </a>
                @else
                    <span class="px-4 py-3 text-sm text-muted">
                        {{ __('website.catalog.next') }}
                    </span>
                @endif
            </nav>
        @endif
    </section>
</x-website.layout>
