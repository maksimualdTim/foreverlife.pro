@props(['seo', 'locale'])
<title>
    {{ $seo['title'] }}
</title>
<meta name="description" content="{{ $seo['description'] }}">
<meta
    name="robots"
    content="{{ $seo['noindex'] ? 'noindex, follow' : 'index, follow, max-image-preview:large' }}"
>
<link rel="canonical" href="{{ $seo['canonical'] }}">
@if (!$seo['noindex'])
    @foreach ($seo['alternates'] as $language => $url)
        <link rel="alternate" hreflang="{{ $language }}" href="{{ $url }}">
    @endforeach
    <link
        rel="alternate"
        hreflang="x-default"
        href="{{ $seo['alternates'][config('website.default_locale')] }}"
    >
@endif
<meta
    property="og:type"
    content="{{ request()->routeIs('website.article') ? 'article' : 'website' }}"
>
<meta property="og:site_name" content="Forever Life">
<meta property="og:title" content="{{ $seo['title'] }}">
<meta property="og:description" content="{{ $seo['description'] }}">
<meta property="og:url" content="{{ $seo['canonical'] }}">
<meta property="og:image" content="{{ $seo['image'] }}">
<meta
    property="og:locale"
    content="{{ ['uz' => 'uz_UZ', 'ru' => 'ru_RU', 'kk' => 'kk_KZ'][$locale] }}"
>
@foreach (['uz' => 'uz_UZ', 'ru' => 'ru_RU', 'kk' => 'kk_KZ'] as $language => $code)
    @if ($language !== $locale)
        <meta property="og:locale:alternate" content="{{ $code }}">
    @endif
@endforeach
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{{ $seo['title'] }}">
<meta name="twitter:description" content="{{ $seo['description'] }}">
<meta name="twitter:image" content="{{ $seo['image'] }}">
