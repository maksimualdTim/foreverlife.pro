{!! '<' . '?xml version="1.0" encoding="UTF-8"?' . '>' !!}
<urlset
    xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"
    xmlns:xhtml="http://www.w3.org/1999/xhtml"
>
    @php
        $entries = [
            ['route' => 'website.home', 'parameters' => []],
            ['route' => 'website.catalog', 'parameters' => []],
        ];
        foreach ($pages as $page) {
            $entries[] = ['route' => 'website.page', 'parameters' => ['page' => $page]];
        }
        foreach (['perfumery', 'cosmetics'] as $type) {
            $entries[] = ['route' => 'website.category', 'parameters' => ['type' => $type]];
        }
        foreach (array_keys($products) as $slug) {
            $entries[] = ['route' => 'website.product', 'parameters' => ['slug' => $slug]];
        }
        foreach (array_keys($articles) as $slug) {
            $entries[] = ['route' => 'website.article', 'parameters' => ['slug' => $slug]];
        }
    @endphp
    @foreach ($entries as $entry)
        @foreach (config('website.locales') as $locale)
            <url>
                <loc>{{ route($entry['route'], ['locale' => $locale, ...$entry['parameters']]) }}</loc>
                @foreach (config('website.locales') as $language)
                    <xhtml:link
                        rel="alternate"
                        hreflang="{{ $language }}"
                        href="{{ route($entry['route'], ['locale' => $language, ...$entry['parameters']]) }}"
                    />
                @endforeach
                <xhtml:link
                    rel="alternate"
                    hreflang="x-default"
                    href="{{ route($entry['route'], ['locale' => config('website.default_locale'), ...$entry['parameters']]) }}"
                />
            </url>
        @endforeach
    @endforeach
</urlset>
