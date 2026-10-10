@props([
    'media',
    'alt',
    'eager' => false,
    'sizes' => '(min-width: 1024px) 30vw, (min-width: 640px) 50vw, 100vw',
])
<img
    {{ $attributes }}
    src="{{ $media['src'] }}"
    @if (isset($media['srcset'])) srcset="{{ $media['srcset'] }}" @endif
    sizes="{{ $sizes }}"
    width="{{ $media['width'] }}"
    height="{{ $media['height'] }}"
    alt="{{ $alt }}"
    loading="{{ $eager ? 'eager' : 'lazy' }}"
    @if ($eager) fetchpriority="high" @endif
    decoding="async"
>
