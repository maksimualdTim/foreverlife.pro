@props(['items', 'label', 'id'])
<div class="media-gallery" data-carousel>
    <div
        id="{{ $id }}"
        class="gallery-track"
        data-carousel-track
        tabindex="0"
        role="region"
        aria-label="{{ $label }}"
    >
        @foreach ($items as $media)
            <figure class="gallery-slide">
                @if (isset($media['video']))
                    <video
                        controls
                        preload="none"
                        playsinline
                        poster="{{ $media['poster'] }}"
                        aria-label="{{ $label . ' · ' . __('website.video') . ' ' . $loop->iteration }}"
                        width="1200"
                        height="900"
                    >
                        <source src="{{ $media['src'] }}" type="video/mp4">
                        <a href="{{ $media['src'] }}">
                            {{ __('website.download') }}
                        </a>
                    </video>
                @else
                    <a
                        href="{{ $media['src'] }}"
                        data-lightbox
                        aria-label="{{ __('website.experience.view_image') . ' · ' . $label . ' ' . $loop->iteration }}"
                    >
                        <x-website.image :media="$media" :alt="$label . ' · ' . __('website.image', ['number' => $loop->iteration])"
                            sizes="(min-width: 1024px) 48vw, 85vw"
                        />
                        <span class="gallery-expand" aria-hidden="true">
                            ↗
                        </span>
                    </a>
                @endif
                <figcaption>
                    <span>
                        {{ $label }}
                    </span>
                    <span>
                        {{ str_pad($loop->iteration, 2, '0', STR_PAD_LEFT) }}
                        / {{ count($items) }}
                    </span>
                </figcaption>
            </figure>
        @endforeach
    </div>
    <div class="gallery-toolbar">
        <p class="text-sm text-muted">
            {{ __('website.experience.team.gallery_hint') }}
        </p>
        <div class="flex gap-2" data-carousel-controls hidden>
            <button
                type="button"
                class="circle-button"
                data-carousel-prev
                aria-controls="{{ $id }}"
                aria-label="{{ __('website.experience.previous') }}"
            >
                ←
            </button>
            <button
                type="button"
                class="circle-button"
                data-carousel-next
                aria-controls="{{ $id }}"
                aria-label="{{ __('website.experience.next') }}"
            >
                →
            </button>
        </div>
    </div>
</div>
