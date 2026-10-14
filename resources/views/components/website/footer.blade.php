@props(['locale'])
<footer id="contacts" class="site-footer">
    <div class="site-container">
        <div class="footer-top">
            <div>
                <p class="eyebrow">
                    FOREVER LIFE / 06
                </p>
                <h2>
                    {{ __('website.footer.line') }}
                </h2>
            </div>
            <a
                href="{{ route('website.page', ['locale' => $locale, 'page' => 'contacts']) }}"
                class="button button-light"
            >
                {{ __('website.nav.contacts') }} ↗
            </a>
        </div>
        <nav class="footer-navigation" id="footer-menu" aria-label="{{ __('website.nav.menu') }}">
            @foreach (['about', 'catalog', 'parfume', 'self-care', 'team', 'blog', 'contacts'] as $item)
                <a
                    href="{{ $item === 'catalog' ? route('website.catalog', ['locale' => $locale]) : route('website.page', ['locale' => $locale, 'page' => $item]) }}">
                    {{ __('website.nav.' . $item) }}
                </a>
            @endforeach
        </nav>
        <div class="py-8">
            <x-website.contacts/>
        </div>
        <p class="footer-wordmark" aria-hidden="true">
            FOREVER LIFE
        </p>
        <div class="footer-bottom">
            <p>
                © {{ date('Y') }} Forever Life. {{ __('website.footer.rights') }}
            </p>
            <a href="{{ route('office') }}">
                {{ __('website.nav.office') }} ↗
            </a>
        </div>
    </div>
</footer>
