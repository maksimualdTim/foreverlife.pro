@props(['locale', 'seo', 'breadcrumbs' => []])
<!doctype html>
<html lang="{{ $locale }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
        <meta name="theme-color" content="#4a3363">
        <script>
            const supportsReveal = 'IntersectionObserver' in window;
            const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            if (supportsReveal && !prefersReducedMotion) {
                document.documentElement.classList.add('reveal-enabled');
                window.websiteRevealFallback = window.setTimeout(() => {
                    document.documentElement.classList.remove('reveal-enabled');
                }, 5000);
            }
        </script>
        <x-website.seo :seo="$seo" :locale="$locale"/>
        <link rel="icon" href="{{ config('website.media.logo.src') }}" type="image/svg+xml">
        @if (app()->isProduction())
            @php
                $websiteVite = clone app(\Illuminate\Foundation\Vite::class);
            @endphp
            {!! $websiteVite->useHotFile(storage_path('framework/website-vite.hot'))([
                'resources/css/website.css',
                'resources/js/website.js',
            ]) !!}
        @else
            @vite(['resources/css/website.css', 'resources/js/website.js'])
        @endif
        @php
            $organization = [
                '@context' => 'https://schema.org',
                '@type' => 'Organization',
                'name' => 'Forever Life',
                'legalName' => 'Forever Life FZ-LLC',
                'url' => route('website.home', ['locale' => config('website.default_locale')]),
                'logo' => asset(config('website.media.logo.src')),
                'email' => 'foreverlifepro@gmail.com',
                'telephone' => '+998200085528',
                'sameAs' => ['https://t.me/foreveradmin'],
            ];
            $crumbItems = [
                [
                    '@type' => 'ListItem',
                    'position' => 1,
                    'name' => __('website.nav.home'),
                    'item' => route('website.home', ['locale' => $locale]),
                ],
            ];
            foreach ($breadcrumbs as $index => $crumb) {
                $crumbItems[] = [
                    '@type' => 'ListItem',
                    'position' => $index + 2,
                    'name' => $crumb['label'],
                    'item' => $crumb['url'],
                ];
            }
            $breadcrumbSchema = [
                '@context' => 'https://schema.org',
                '@type' => 'BreadcrumbList',
                'itemListElement' => $crumbItems,
            ];
            $schemaFlags =
                JSON_UNESCAPED_UNICODE |
                JSON_UNESCAPED_SLASHES |
                JSON_HEX_TAG |
                JSON_HEX_AMP |
                JSON_HEX_APOS |
                JSON_HEX_QUOT;
        @endphp
        <script type="application/ld+json">{!! json_encode($organization, $schemaFlags) !!}</script>
        @if (count($breadcrumbs))
            <script type="application/ld+json">{!! json_encode($breadcrumbSchema, $schemaFlags) !!}</script>
        @endif
        {{ $schema ?? '' }}
    </head>
    <body>
        <a
            href="#main"
            class="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-xl focus:bg-white focus:p-4"
        >
            {{ __('website.nav.skip') }}
        </a>
        <x-website.header :locale="$locale" :seo="$seo"/>
        <main id="main" tabindex="-1">
            <x-website.breadcrumbs :breadcrumbs="$breadcrumbs" :locale="$locale"/>
            {{ $slot }}
        </main>
        <x-website.footer :locale="$locale"/>
        @if (request()->route('page') === 'team')
            <dialog
                class="media-lightbox"
                data-media-lightbox
                aria-label="{{ __('website.experience.view_gallery') }}"
            >
                <button type="button" class="circle-button" aria-label="{{ __('website.experience.close') }}">
                    ×
                </button>
                <img src="{{ config('website.media.team.src') }}" width="1200" height="900" alt="">
                <p>
                </p>
            </dialog>
        @endif
    </body>
</html>
