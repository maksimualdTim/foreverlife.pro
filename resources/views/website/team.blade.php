<section class="team-hero">
    <x-website.image
        :media="config('website.media.team')"
        :alt="$data['title']"
        :eager="true"
        sizes="100vw"
    />
    <div class="site-container">
        <p class="eyebrow">
            {{ $data['title'] }}
        </p>
        <h1 class="editorial-title">
            {{ __('website.experience.team.hero.0') }}
            <em>
                {{ __('website.experience.team.hero.1') }}
            </em>
        </h1>
        <p>
            {{ __('website.experience.team.intro') }}
        </p>
        <a href="#community-intro" class="circle-button" aria-label="{{ __('website.experience.scroll') }}">
            ↓
        </a>
    </div>
</section>

<section id="community-intro" class="site-container section-space team-intro">
    <p class="eyebrow">
        FOREVER LIFE / {{ __('website.experience.people') }}
    </p>
    <h2 class="manifesto-title">
        {{ $data['intro'] }}
    </h2>
    <nav class="community-index" aria-label="{{ __('website.nav.team') }}">
        @foreach (__('website.experience.community_labels') as $label)
            <a href="#community-{{ $loop->index }}">
                <span>
                    0{{ $loop->iteration }}
                </span>
                {{ $label }}
                <span aria-hidden="true">
                    ↓
                </span>
            </a>
        @endforeach
    </nav>
</section>
@foreach ($data['sections'] as $index => $section)
    <section
        id="community-{{ $index }}"
        @class([
            'community-section section-space',
            'community-section-dark' => $index % 2 === 1,
        ])
    >
        <div class="site-container">
            <div class="community-section-heading">
                <div>
                    <p class="eyebrow">
                        0{{ $loop->iteration }} /
                        {{ __('website.experience.community_labels.' . $index) }}
                    </p>
                    <h2 class="section-title">
                        {{ $section['title'] }}
                    </h2>
                </div>
                <p class="section-description">
                    {{ $section['text'] }}
                </p>
            </div>
            <x-website.gallery
                :items="config('website.community.' . $index)"
                :label="__('website.experience.community_labels.' . $index)"
                :id="'gallery-' . $index"
            />
        </div>
    </section>
@endforeach
