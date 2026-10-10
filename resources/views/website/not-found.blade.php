<x-website.layout :locale="$locale" :seo="$seo">
    <section class="site-container section-space flex flex-col items-start gap-7">
        <p class="eyebrow">
            404
        </p>
        <h1 class="section-title">
            {{ __('website.not_found') }}
        </h1>
        <p class="max-w-xl leading-8 text-muted">
            {{ __('website.not_found_description') }}
        </p>
        <div class="flex flex-wrap gap-4">
            <a class="button" href="{{ route('website.home', ['locale' => $locale]) }}">
                {{ __('website.nav.home') }}
            </a>
            <a class="button button-outline" href="{{ route('website.catalog', ['locale' => $locale]) }}">
                {{ __('website.nav.catalog') }}
            </a>
        </div>
    </section>
</x-website.layout>
