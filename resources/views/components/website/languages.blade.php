@props(['locale', 'seo'])
<nav
    aria-label="{{ __('website.nav.language') }}"
    class="flex items-center gap-1 text-xs font-semibold"
>
    @foreach (['uz' => 'UZ', 'ru' => 'RU', 'kk' => 'ҚАЗ'] as $language => $label)
        @php
            $parameters = request()->route()->parameters();
            $parameters['locale'] = $language;
            $query = request()->routeIs('website.catalog', 'website.category')
                ? array_filter(request()->only(['q', 'page']), 'is_scalar')
                : [];
            $languageUrl = request()->routeIs('website.not-found')
                ? $seo['alternates'][$language]
                : route(request()->route()->getName(), [...$parameters, ...$query]);
        @endphp
        <a
            href="{{ $languageUrl }}"
            hreflang="{{ $language }}"
            lang="{{ $language }}"
            @if ($locale === $language) aria-current="page" @endif
            @class([
                'rounded-full px-1.5 py-2.5 sm:px-3',
                'bg-brand text-white' => $locale === $language,
                'text-muted hover:bg-brand/5' => $locale !== $language,
            ])
        >{{ $label }}
        </a>
    @endforeach
</nav>
