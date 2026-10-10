@php
    $care = __('website.experience.care');
@endphp

<section class="care-hero story-hero">
    <div class="site-container story-hero-grid">
        <div class="story-hero-copy">
            <p class="eyebrow">
                FOREVER LIFE / {{ __('website.types.cosmetics') }}
            </p>
            <h1 class="editorial-title">
                {{ $care['hero'][0] }}
                <em>
                    {{ $care['hero'][1] }}
                </em>
            </h1>
            <p class="hero-intro">
                {{ $care['intro'] }}
            </p>
            <a
                class="button button-light"
                href="{{ route('website.category', ['locale' => $locale, 'type' => 'cosmetics']) }}"
            >
                {{ __('website.experience.explore') }} ↗
            </a>
        </div>
        <div class="care-hero-image" data-tilt>
            <x-website.image
                :media="config('website.editorial.careHero')"
                :alt="__('website.pages.self-care.title')"
                :eager="true"
                sizes="(min-width: 1024px) 55vw, 100vw"
            />
            <span>
                FOREVER
                <br>
                LIFE
            </span>
        </div>
    </div>
</section>

<section class="site-container section-space">
    <div class="manufacturing-heading">
        <x-website.section-heading
            number="01"
            :label="$care['manufacturing_label']"
            :title="$care['manufacturing']"
        />
        <p class="manufacturer-name">
            {{ $care['manufacturer'] }}
        </p>
    </div>
    <div class="manufacturing-grid">
        <figure class="factory-photo">
            <x-website.image
                :media="config('website.editorial.factory')"
                :alt="$care['manufacturer']"
                sizes="(min-width: 1024px) 55vw, 100vw"
                data-reveal
            />
            <figcaption>
                Sanshui · {{ $care['location'] }}
            </figcaption>
        </figure>
        <div class="flex flex-col gap-6">
            <p class="section-description">
                {{ $care['manufacturing_text'] }}
            </p>
            <p class="text-base leading-8 text-muted">
                {{ $care['manufacturing_detail'] }}
            </p>
            <div class="factory-stat">
                <span role="img" data-count-up="230" aria-label="230+">
                    <span aria-hidden="true">
                        230+
                    </span>
                </span>
                <p>
                    {{ $care['years'] }}
                </p>
            </div>
            <p class="text-sm text-muted">
                1790 — {{ $care['founded'] }}
            </p>
        </div>
    </div>
</section>

<section class="quality-section section-space">
    <div class="site-container quality-grid">
        <div>
            <x-website.section-heading
                number="02"
                :label="__('website.experience.details')"
                :title="$care['standards']"
                :text="$care['standards_intro']"
            />
            <div class="quality-seal" aria-hidden="true">
                <span>
                    GMP
                </span>
                <span>
                    ISO 22716 · GMPC ·
                    HALAL
                </span>
            </div>
        </div>
        <div class="quality-list" data-accordion>
            @foreach ($care['quality'] as $quality)
                <details
                    class="quality-item"
                    name="quality-details"
                    @if ($loop->first) open @endif
                >
                    <summary>
                        <span>
                            0{{ $loop->iteration }}
                        </span>
                        <span class="quality-title">
                            {{ $quality['title'] }}
                        </span>
                        <span class="disclosure-icon" aria-hidden="true">
                            +
                        </span>
                    </summary>
                    <div class="quality-panel">
                        <div class="quality-inner">
                            <div class="quality-body">
                                <p>
                                    {{ $quality['text'] }}
                                </p>
                            </div>
                        </div>
                    </div>
                </details>
            @endforeach
        </div>
    </div>
</section>

<x-website.bestsellers
    :products="$products"
    :locale="$locale"
    :text="$care['bestsellers_text']"
    type="cosmetics"
/>
<section class="certificates-section section-space">
    <div class="site-container">
        <x-website.section-heading
            number="03"
            :label="'ISO 22716 / GMPC / HALAL'"
            :title="$care['certificates']"
            :text="$care['certificates_intro']"
        />
        <div class="certificate-grid">
            @foreach (config('website.editorial.certificates') as $certificate)
                <a class="certificate-card" href="{{ $certificate['file'] }}" target="_blank" rel="noopener">
                    <div>
                        <x-website.image :media="$certificate['preview']" :alt="__('website.certificate', ['number' => $loop->iteration]) .
                                ' · ' .
                                $certificate['name']"
                            sizes="(min-width: 768px) 30vw, 80vw"
                        />
                        <span>
                            PDF ↗
                        </span>
                    </div>
                    <h3>
                        {{ $certificate['name'] }}
                    </h3>
                    <p>
                        {{ __('website.certificate', ['number' => $loop->iteration]) }}
                    </p>
                </a>
            @endforeach
        </div>
    </div>
</section>
