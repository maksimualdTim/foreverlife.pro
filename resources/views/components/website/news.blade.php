@props(['articles', 'locale'])
<div class="grid gap-10 md:grid-cols-2">
    @foreach ($articles as $article)
        <article class="flex flex-col gap-5">
            <a
                href="{{ route('website.article', ['locale' => $locale, 'slug' => $article['slug']]) }}"
                tabindex="-1"
                aria-hidden="true"
            >
                <x-website.image
                    :media="$article['images'][0]"
                    :alt="$article['title']"
                    class="aspect-[16/10] w-full rounded-card object-cover"
                    sizes="(min-width: 768px) 50vw, 100vw"
                />
            </a>
            <time datetime="{{ $article['date'] }}" class="eyebrow">
                {{ $article['date'] }}
            </time>
            <h3 class="text-xl font-medium sm:text-2xl">
                <a
                    class="hover:underline"
                    href="{{ route('website.article', ['locale' => $locale, 'slug' => $article['slug']]) }}"
                >
                    {{ $article['title'] }} ↗
                </a>
            </h3>
            <p class="text-muted">
                {{ $article['excerpt'] }}
            </p>
        </article>
    @endforeach
</div>
