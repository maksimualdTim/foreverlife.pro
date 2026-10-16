@props(['src' => null, 'name' => '', 'class' => ''])
@if ($src)
    <img src="{{ asset($src) }}" alt="{{ $name }}" class="{{ $class }}" loading="lazy" width="240" height="280">
@else
    <div class="shopping-image-placeholder {{ $class }}"><span>{{ __('commerce.imageMissing') }}</span></div>
@endif
