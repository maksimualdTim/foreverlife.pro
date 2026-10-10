<x-website.layout :locale="$locale" :seo="$seo">
    <section class="home-hero" data-tilt>
        <div class="hero-orbit hero-orbit-one" aria-hidden="true">
        </div>
        <div class="hero-orbit hero-orbit-two" aria-hidden="true">
        </div>
        <div class="site-container home-hero-grid">
            <div class="home-hero-copy">
                <p class="eyebrow">
                    <span class="status-dot">
                    </span>
                    {{ __('website.home.eyebrow') }}
                </p>
                <h1 class="home-title">
                    @foreach (__('website.experience.home_headline') as $line)
                        <span @class(['display-accent' => $loop->last])>{{ $line }}
                        </span>
                    @endforeach
                </h1>
                <p class="hero-intro">
                    {{ __('website.home.intro') }}
                </p>
                <div class="flex flex-wrap items-center gap-6">
                    <a class="button button-light" href="{{ route('website.catalog', ['locale' => $locale]) }}">
                        {{ __('website.discover') }}
                        <span aria-hidden="true">
                            ↗
                        </span>
                    </a>
                    <a class="text-link" href="{{ route('website.page', ['locale' => $locale, 'page' => 'about']) }}">
                        {{ __('website.experience.story') }}
                        <span aria-hidden="true">
                            →
                        </span>
                    </a>
                </div>
            </div>
            <div class="hero-stage">
                <span class="hero-stage-word" aria-hidden="true">
                    LIFE
                </span>
                <figure class="hero-photo hero-photo-main">
                    <x-website.image
                        :media="config('website.editorial.perfume')"
                        :alt="__('website.pages.parfume.title')"
                        :eager="true"
                        sizes="(min-width: 1024px) 36vw, 72vw"
                    />
                    <figcaption>
                        FOREVER LIFE
                        <span>
                            BY SELUZ
                        </span>
                    </figcaption>
                </figure>
                <figure class="hero-photo hero-photo-care">
                    <x-website.image
                        :media="config('website.editorial.skincare')"
                        :alt="__('website.pages.self-care.title')"
                        :eager="true"
                        sizes="(min-width: 1024px) 18vw, 35vw"
                    />
                    <figcaption>
                        {{ __('website.types.cosmetics') }}
                        <span aria-hidden="true">
                            ✦
                        </span>
                    </figcaption>
                </figure>
                <a href="#collections" class="hero-seal" aria-label="{{ __('website.experience.scroll') }}">
                    <img src="{{ config('website.media.logo.src') }}" width="62" height="40" alt="">
                    <span aria-hidden="true">
                        ↓
                    </span>
                </a>
                <span class="hero-stage-note">
                    {{ __('website.experience.since') }}
                </span>
            </div>
            <div class="hero-bottom">
                <span>
                    FOREVER LIFE —
                    {{ __('website.experience.collection') }}
                </span>
                <a href="#collections">
                    {{ __('website.experience.scroll') }}
                    <span aria-hidden="true">
                        ↓
                    </span>
                    <span>
                        01 — 06
                    </span>
                </a>
            </div>
        </div>
    </section>

    <section class="brand-intro site-container section-space">
        <p class="eyebrow">
            FOREVER LIFE / {{ __('website.experience.story') }}
        </p>
        <h2 class="manifesto-title">
            {{ __('website.experience.home_manifesto') }}
        </h2>
        <div class="brand-stats">
            @foreach (['20 000+' => 'partners_stat', '20' => 'regions_stat', '2024' => 'founded_stat'] as $value => $key)
                <div>
                    <span
                        @if ($key !== 'founded_stat') role="img" data-count-up="{{ (int) str_replace(' ', '', $value) }}" aria-label="{{ $value }}" @endif
                    >
                        <span @if ($key !== 'founded_stat') aria-hidden="true" @endif>
                            {{ $value }}
                        </span>
                    </span>
                    <p>
                        {{ __('website.home.' . $key) }}
                    </p>
                </div>
            @endforeach
        </div>
    </section>

    <section id="collections" class="site-container pb-20 sm:pb-32">
        <x-website.section-heading
            number="01"
            :label="__('website.nav.catalog')"
            :title="__('website.home.collections')"
            :text="__('website.home.collections_text')"
        />
        <div class="collection-grid">
            @foreach (['parfume' => ['perfume', 'perfumery', 'perfume_caption'], 'self-care' => ['careHero', 'cosmetics', 'care_caption']] as $page => $collection)
                <a
                    href="{{ route('website.page', ['locale' => $locale, 'page' => $page]) }}"
                    class="collection-tile"
                >
                    <div class="collection-tile-media" data-reveal>
                        <x-website.image
                            :media="config('website.editorial.' . $collection[0])"
                            :alt="__('website.types.' . $collection[1])"
                            sizes="(min-width: 768px) 50vw, 100vw"
                        />
                    </div>
                    <div class="collection-tile-copy">
                        <p class="eyebrow">
                            0{{ $loop->iteration }} / FOREVER LIFE
                        </p>
                        <h3>
                            {{ __('website.types.' . $collection[1]) }}
                        </h3>
                        <div>
                            <p>
                                {{ __('website.experience.' . $collection[2]) }}
                            </p>
                            <span class="circle-button" aria-hidden="true">
                                ↗
                            </span>
                        </div>
                    </div>
                </a>
            @endforeach
        </div>
    </section>

    <section class="collection-showcase section-space">
        <div class="site-container">
            <div class="section-heading-row">
                <x-website.section-heading
                    :label="__('website.experience.collection')"
                    :title="__('website.home.featured')"
                />
                <a class="text-link" href="{{ route('website.catalog', ['locale' => $locale]) }}">
                    {{ __('website.experience.all_products') }}
                    <span aria-hidden="true">
                        ↗
                    </span>
                </a>
            </div>
            <div class="product-grid">
                @foreach ($featured as $product)
                    <x-website.product-card :product="$product" :locale="$locale"/>
                @endforeach
            </div>
        </div>
    </section>

    <section id="team" class="community-banner">
        <x-website.image :media="config('website.media.team')" :alt="__('website.nav.team')" sizes="100vw"/>
        <div class="site-container community-banner-copy">
            <p class="eyebrow">
                02 / {{ __('website.nav.team') }}
            </p>
            <h2>
                {{ __('website.home.team') }}
            </h2>
            <p>
                {{ __('website.home.team_text') }}
            </p>
            <a
                class="button button-light"
                href="{{ route('website.page', ['locale' => $locale, 'page' => 'team']) }}"
            >
                {{ __('website.experience.view_gallery') }}
                <span aria-hidden="true">
                    ↗
                </span>
            </a>
        </div>
    </section>

    <section class="site-container section-space">
        <x-website.section-heading
            :label="__('website.experience.founder_caption')"
            :title="__('website.experience.people')"
        />
        <div class="founder-grid">
            @foreach (__('website.founders') as $index => $founder)
                <article class="founder-profile">
                    <div class="founder-portrait" data-reveal>
                        <x-website.image :media="config('website.media.founder' . ($index + 1))" :alt="$founder['name']"/>
                        <span aria-hidden="true">
                            0{{ $loop->iteration }}
                        </span>
                    </div>
                    <p class="eyebrow">
                        {{ $founder['role'] }}
                    </p>
                    <h3>
                        {{ $founder['name'] }}
                    </h3>
                    <blockquote>
                        «{{ $founder['quote'] }}»
                    </blockquote>
                </article>
            @endforeach
        </div>
    </section>

    <section id="partners" class="partners-section section-space">
        <div class="site-container partners-grid">
            <div>
                <p class="eyebrow">
                    03 / {{ __('website.experience.partner_caption') }}
                </p>
                <h2 class="section-title">
                    {{ __('website.home.partners') }}
                </h2>
                <p class="section-description mt-6">
                    {{ __('website.home.partners_text') }}
                </p>
                <span class="quote-mark" aria-hidden="true">
                    “
                </span>
            </div>
            <div data-carousel>
                <div
                    id="partner-stories"
                    class="testimonials-track"
                    data-carousel-track
                    tabindex="0"
                    role="region"
                    aria-label="{{ __('website.experience.partner_caption') }}"
                >
                    @foreach (__('website.testimonials') as $testimonial)
                        <figure class="testimonial-slide">
                            <blockquote>
                                «{{ $testimonial['quote'] }}»
                            </blockquote>
                            <figcaption>
                                <span class="testimonial-initial" aria-hidden="true">
                                    {{ mb_substr($testimonial['name'], 0, 1) }}
                                </span>
                                {{ $testimonial['name'] }}
                                <span class="ml-auto text-sm">
                                    0{{ $loop->iteration }} / 04
                                </span>
                            </figcaption>
                        </figure>
                    @endforeach
                </div>
                <div class="mt-6 flex justify-end gap-2" data-carousel-controls hidden>
                    <button
                        class="circle-button"
                        data-carousel-prev
                        aria-controls="partner-stories"
                        aria-label="{{ __('website.experience.previous') }}"
                    >
                        ←
                    </button>
                    <button
                        class="circle-button"
                        data-carousel-next
                        aria-controls="partner-stories"
                        aria-label="{{ __('website.experience.next') }}"
                    >
                        →
                    </button>
                </div>
            </div>
        </div>
    </section>

    <section id="process" class="site-container section-space process-section">
        <div class="process-heading">
            <x-website.section-heading
                number="04"
                :label="__('website.experience.process_caption')"
                :title="__('website.home.process')"
                :text="__('website.home.process_text')"
            />
            <x-website.image
                :media="config('website.editorial.step4')"
                alt=""
                class="process-sculpture"
                data-tilt
            />
        </div>
        <ol class="process-list">
            @foreach (__('website.steps') as $index => $step)
                <li>
                    <span class="eyebrow">
                        0{{ $loop->iteration }}
                    </span>
                    <x-website.image :media="config('website.editorial.step' . ($index + 1))" alt="" sizes="100px"/>
                    <div>
                        <h3>
                            {{ $step['title'] }}
                        </h3>
                        <p>
                            {{ $step['text'] }}
                        </p>
                    </div>
                    <span class="process-arrow" aria-hidden="true">
                        ✦
                    </span>
                </li>
            @endforeach
        </ol>
    </section>

    <section id="news" class="journal-section section-space">
        <div class="site-container">
            <div class="section-heading-row">
                <x-website.section-heading
                    number="05"
                    :label="__('website.nav.blog')"
                    :title="__('website.home.news')"
                />
                <a class="text-link" href="{{ route('website.page', ['locale' => $locale, 'page' => 'blog']) }}">
                    {{ __('website.nav.blog') }} ↗
                </a>
            </div>
            <x-website.news :articles="$articles" :locale="$locale"/>
        </div>
    </section>
</x-website.layout>
