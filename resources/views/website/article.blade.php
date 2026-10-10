<x-website.layout :locale="$locale" :seo="$seo" :breadcrumbs="$breadcrumbs">
    <x-slot:schema>
        @php
            $articleSchema = [
                '@context' => 'https://schema.org',
                '@type' => 'Article',
                'headline' => $article['title'],
                'datePublished' => $article['date'],
                'image' => asset($article['images'][0]['src']),
                'inLanguage' => $locale,
                'mainEntityOfPage' => $seo['canonical'],
                'author' => ['@type' => 'Organization', 'name' => 'Forever Life'],
            ];
            $schemaFlags = JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES
                | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT;
        @endphp
        <script type="application/ld+json">{!! json_encode($articleSchema, $schemaFlags) !!}</script>
    </x-slot:schema>
    <article class="site-container flex max-w-4xl flex-col gap-8 pb-24 pt-5">
        <time class="eyebrow" datetime="{{ $article['date'] }}">
            {{ $article['date'] }}
        </time>
        <h1 class="section-title">
            {{ $article['title'] }}
        </h1>
        <p class="text-lg leading-8 text-muted">
            {{ $article['excerpt'] }}
        </p>
        <div class="prose-content">
            @foreach (explode("\n", $article['body']) as $paragraph)
                @if (trim($paragraph) !== '')
                    <p>
                        {{ $paragraph }}
                    </p>
                @endif
            @endforeach
        </div>
        <div class="flex flex-col gap-7">
            @foreach ($article['images'] as $image)
                <x-website.image :media="$image" :alt="$article['title'] . ' · ' . __('website.image', ['number' => $loop->iteration])"
                    :eager="$loop->first"
                    class="w-full rounded-card"
                    sizes="(min-width: 1024px) 800px, 100vw"
                />
            @endforeach
        </div>
    </article>
</x-website.layout>
