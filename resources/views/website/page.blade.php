<x-website.layout :locale="$locale" :seo="$seo" :breadcrumbs="$breadcrumbs">
    @if (in_array($page, ['about', 'self-care', 'parfume', 'team'], true))
        @include('website.' . $page)
    @else
        <section class="site-container journal-hero">
            <p class="eyebrow">
                FOREVER LIFE / {{ __('website.experience.story') }}
            </p>
            <h1 class="editorial-title">
                {{ $data['title'] }}
            </h1>
            <p class="section-description">
                {{ $data['intro'] }}
            </p>
        </section>
        @if ($page === 'blog')
            <section class="site-container pb-24">
                <x-website.news :articles="$articles" :locale="$locale"/>
            </section>
        @endif
        @if ($page === 'contacts')
            <section class="site-container pb-24">
                <h2 class="sr-only">
                    {{ __('website.nav.contacts') }}
                </h2>
                <div class="contact-page-panel">
                    <x-website.contacts/>
                </div>
            </section>
        @endif
    @endif
</x-website.layout>
