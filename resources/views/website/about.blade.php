@php
    $story = __('website.experience.about');
@endphp

<section class="story-hero about-hero">
    <div class="site-container story-hero-grid">
        <div class="story-hero-copy">
            <p class="eyebrow">
                FOREVER LIFE / {{ __('website.nav.about') }}
            </p>
            <h1 class="editorial-title">
                {{ $story['hero'][0] }}
                <em>
                    {{ $story['hero'][1] }}
                </em>
            </h1>
            <p class="hero-intro">
                {{ $story['intro'] }}
            </p>
            <a href="#our-story" class="circle-button" aria-label="{{ __('website.experience.story') }}">
                ↓
            </a>
        </div>
        <div class="about-hero-art" data-tilt>
            <x-website.image
                :media="config('website.editorial.sphere')"
                alt=""
                class="about-sphere"
                data-spin
                :eager="true"
            />
            <x-website.image
                :media="config('website.editorial.life')"
                :alt="$story['hero'][0] . ' ' . $story['hero'][1]"
                :eager="true"
                class="about-life"
                sizes="(min-width: 1024px) 45vw, 90vw"
            />
            <span class="about-year">
                2024
                <span>
                    FOREVER LIFE
                </span>
            </span>
        </div>
    </div>
</section>

<section id="our-story" class="site-container section-space">
    <div class="story-introduction">
        <p class="eyebrow">
            01 / {{ $story['company'] }}
        </p>
        <h2 class="manifesto-title">
            {{ $story['company_text'] }}
        </h2>
    </div>
    <div class="history-grid">
        <div class="history-photo" data-reveal>
            <x-website.image
                :media="config('website.editorial.about1')"
                :alt="$story['company']"
                sizes="(min-width: 1024px) 58vw, 100vw"
            />
        </div>
        <div class="history-copy">
            <span class="oversized-year">
                2024
            </span>
            <h2 class="text-3xl">
                {{ $story['history'] }}
            </h2>
            <p class="section-description">
                {{ $story['history_text'] }}
            </p>
            <p class="text-sm leading-7 text-muted">
                {{ $data['sections'][0]['text'] }}
            </p>
        </div>
    </div>
    <div class="values-grid">
        <div>
            <p class="eyebrow">
                02 / FOREVER LIFE
            </p>
            <h2 class="section-title mt-5">
                {{ $story['advantages'] }}
            </h2>
            <p class="section-description mt-6">
                {{ $story['advantages_text'] }}
            </p>
            <ol class="value-list">
                @foreach ($story['values'] as $value)
                    <li>
                        <span>
                            0{{ $loop->iteration }}
                        </span>
                        {{ $value }}
                    </li>
                @endforeach
            </ol>
        </div>
        <div class="story-photo-pair">
            <x-website.image
                :media="config('website.editorial.about2')"
                :alt="$story['history']"
                sizes="(min-width: 1024px) 32vw, 75vw"
            />
            <x-website.image
                :media="config('website.editorial.about3')"
                :alt="$story['advantages']"
                sizes="(min-width: 1024px) 24vw, 60vw"
            />
        </div>
    </div>
</section>

<section class="principles-section">
    <div class="site-container section-space">
        <p class="eyebrow">
            03 / FOREVER LIFE
        </p>
        @foreach ($story['principles'] as $index => $principle)
            <article class="principle-row">
                <span class="principle-number" aria-hidden="true">
                    0{{ $loop->iteration }}
                </span>
                <div>
                    <p class="eyebrow">
                        {{ $principle['label'] }}
                    </p>
                    <h2>
                        {{ $principle['title'] }}
                    </h2>
                    <p>
                        {{ $principle['text'] }}
                    </p>
                </div>
                <x-website.image
                    :media="config('website.editorial.principle' . ($index + 1))"
                    alt=""
                    sizes="240px"
                    data-spin
                />
            </article>
        @endforeach
    </div>
</section>

<section class="brand-quote site-container section-space">
    <img src="{{ config('website.media.logo.src') }}" width="100" height="62" alt="">
    <h2>
        {{ $story['quote'] }}
    </h2>
    <a class="text-link" href="{{ route('website.page', ['locale' => $locale, 'page' => 'team']) }}">
        {{ __('website.nav.team') }} ↗
    </a>
</section>
