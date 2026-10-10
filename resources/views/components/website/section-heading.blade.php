@props(['number' => null, 'label', 'title', 'text' => null])
<div {{ $attributes->class(['section-heading']) }}>
    <p class="eyebrow">
        @if ($number)
            <span class="section-number">
                {{ $number }}
            </span>
        @endif{{ $label }}
    </p>
    <h2 class="section-title">
        {{ $title }}
    </h2>
    @if ($text)
        <p class="section-description">
            {{ $text }}
        </p>
    @endif
</div>
