@php
    $fragrance = __('website.experience.fragrance');
@endphp

<section class="fragrance-hero story-hero">
    <div class="site-container story-hero-grid">
        <div class="story-hero-copy">
            <p class="eyebrow">
                FOREVER LIFE BY SELUZ
            </p>
            <h1 class="editorial-title">
                {{ $fragrance['hero'][0] }}
                <em>
                    {{ $fragrance['hero'][1] }}
                </em>
            </h1>
            <p class="hero-intro">
                {{ $fragrance['intro'] }}
            </p>
            <a
                class="button button-light"
                href="{{ route('website.category', ['locale' => $locale, 'type' => 'perfumery']) }}"
            >
                {{ __('website.experience.explore') }} ↗
            </a>
        </div>
        <div class="fragrance-hero-image" data-tilt>
            <x-website.image
                :media="config('website.media.hero')"
                :alt="$data['title']"
                :eager="true"
                sizes="(min-width: 1024px) 55vw, 100vw"
            />
            <span class="fragrance-signature">
                by
                <em>
                    SELUZ
                </em>
            </span>
        </div>
    </div>
</section>

<section class="site-container section-space seluz-story">
    <div class="seluz-portrait">
        <div class="seluz-ring" aria-hidden="true">
        </div>
        <x-website.image
            :media="config('website.editorial.seluz')"
            alt="SELUZ"
            sizes="(min-width: 1024px) 40vw, 80vw"
        />
        <span>
            SELUZ
            <br>
            ×
            <br>
            FOREVER LIFE
        </span>
    </div>
    <div>
        <x-website.section-heading
            number="01"
            label="FOREVER LIFE BY SELUZ"
            :title="$fragrance['partnership']"
            :text="$fragrance['partnership_text']"
        />
        <p class="text-sm leading-7 text-muted mt-6">
            {{ $data['sections'][0]['text'] }}
        </p>
    </div>
</section>

<section class="fragrance-notes section-space">
    <div class="site-container">
        <p class="eyebrow">
            02 / {{ __('website.experience.details') }}
        </p>
        @foreach ($fragrance['features'] as $index => $feature)
            <article class="fragrance-note">
                <span class="note-number">
                    0{{ $loop->iteration }}
                </span>
                <x-website.image
                    :media="config('website.editorial.fragrance' . ($index + 1))"
                    alt=""
                    sizes="180px"
                />
                <h2>
                    {{ $feature['title'] }}
                </h2>
                <p>
                    {{ $feature['text'] }}
                </p>
            </article>
        @endforeach
    </div>
</section>

<x-website.bestsellers
    :products="$products"
    :locale="$locale"
    :text="$fragrance['bestsellers_text']"
    type="perfumery"
/>
<section class="fragrance-advantages">
    <div class="site-container section-space">
        <x-website.section-heading number="03" label="FOREVER LIFE" :title="$fragrance['advantages']"/>
        <ol>
            @foreach ($fragrance['advantages_items'] as $advantage)
                <li>
                    <span>
                        0{{ $loop->iteration }}
                    </span>
                    <h3>
                        {{ $advantage }}
                    </h3>
                    <span aria-hidden="true">
                        ✦
                    </span>
                </li>
            @endforeach
        </ol>
    </div>
</section>
