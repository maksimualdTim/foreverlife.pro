@props(['name'])
<svg
    {{ $attributes->merge(['class' => 'site-icon']) }}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.6"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
>
    @switch($name)
        @case('search')
            <circle cx="10.5" cy="10.5" r="6.5"/>
            <path d="m16 16 4.5 4.5"/>
        @break
        @case('favorites')
            <path
                d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z"
            />
        @break
        @case('cart')
            <path d="M3 3h2l2.5 12h11L21 7H6"/>
            <circle cx="9" cy="20" r="1"/>
            <circle cx="18" cy="20" r="1"/>
        @break
        @case('profile')
            <circle cx="12" cy="8" r="4"/>
            <path d="M4 21a8 8 0 0 1 16 0"/>
        @break
        @case('menu')
            <path d="M4 6h16M4 12h16M4 18h10"/>
        @break
        @case('shop')
            <path d="M5 8h14l1 13H4L5 8Z"/>
            <path d="M8 8V6a4 4 0 0 1 8 0v2"/>
        @break
        @case('chevron-down')
            <path d="m6 9 6 6 6-6"/>
        @break
        @case('check')
            <path d="m5 12 4 4L19 6"/>
        @break
        @case('close')
            <path d="m6 6 12 12M6 18 18 6"/>
        @break
    @endswitch
</svg>
