@props(['breadcrumbs', 'locale'])
@if (count($breadcrumbs))
    <nav aria-label="{{ __('website.nav.home') }}" class="site-container py-7 text-xs text-muted">
        <ol class="flex flex-wrap gap-x-3 gap-y-2">
            <li>
                <a class="hover:underline" href="{{ route('website.home', ['locale' => $locale]) }}">
                    {{ __('website.nav.home') }}
                </a>
            </li>
            @foreach ($breadcrumbs as $crumb)
                <li class="flex gap-3">
                    <span aria-hidden="true">
                        /
                    </span>
                    @if ($loop->last)
                        <span aria-current="page">
                            {{ $crumb['label'] }}
                        </span>
                    @else
                        <a class="hover:underline" href="{{ $crumb['url'] }}">
                            {{ $crumb['label'] }}
                        </a>
                    @endif
                </li>
            @endforeach
        </ol>
    </nav>
@endif
