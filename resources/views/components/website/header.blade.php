@props(['locale', 'seo'])
<header
    class="site-header"
    @if(request()->routeIs('store.*') && request()->user()) data-account-region="{{ request()->user()->shoppingMarket() === 'KZ' ? 'kk' : 'uz' }}" @endif
    data-store-cart="{{ route('store.cart.add', ['locale' => $locale]) }}" data-store-favorites="{{ route('store.favorites.store', ['locale' => $locale]) }}" data-session-url="{{ route('website.session') }}"
    data-office-url="{{ route('office') }}"
    data-cart-label="{{ __('website.shop_ui.cart') }}"
    data-favorite-add-label="{{ __('website.shop_ui.add_to_favorites') }}" data-favorite-remove-label="{{ __('commerce.remove') }} · {{ __('commerce.favorites') }}"
    data-favorites-label="{{ __('website.shop_ui.favorites') }}"
>
    <div class="site-container flex items-center justify-end gap-2 border-b border-current/10 py-2 text-xs">
        <div data-shop-region-choice @if(request()->routeIs('store.*') && request()->user()) hidden @endif><x-website.select id="shop-region" name="shop-region" :label="__('website.shop_ui.region')" value="uz" :options="['uz' => 'Uzbekiston', 'kk' => 'Qazaqstan']" :select-attributes="['data-shop-region' => true]" class="region-picker"/></div>
        <p data-shop-region-fixed @unless(request()->routeIs('store.*') && request()->user()) hidden @endunless><span>{{ __('website.shop_ui.region') }}</span> · <strong data-shop-region-name></strong></p>
    </div>
    <div class="site-container header-inner">
        <a
            href="{{ route('website.home', ['locale' => $locale]) }}"
            aria-label="Forever Life · {{ __('website.nav.home') }}"
            class="site-brand"
        >
            <img src="{{ config('website.media.logo.src') }}" width="52" height="32" alt="" class="h-8 w-13">
            <span>
                FOREVER
                <br>
                LIFE
            </span>
        </a>
        <nav aria-label="{{ __('website.nav.menu') }}" class="desktop-navigation">
            @foreach (['about', 'catalog', 'parfume', 'self-care', 'team', 'blog', 'contacts'] as $item)
                <a
                    class="nav-link"
                    href="{{ $item === 'catalog' ? route('website.catalog', ['locale' => $locale]) : route('website.page', ['locale' => $locale, 'page' => $item]) }}"
                >
                    {{ __('website.nav.' . $item) }}
                </a>
            @endforeach
        </nav>
        <div class="header-actions">
            <x-website.languages :locale="$locale" :seo="$seo"/>
            <a
                class="icon-link"
                href="{{ route('website.catalog', ['locale' => $locale]) }}#catalog-search"
                data-open-dialog="site-search"
                aria-label="{{ __('website.shop_ui.search') }}"
                title="{{ __('website.shop_ui.search') }}"
            >
                <x-website.icon name="search"/>
            </a>
            @foreach (['favorites', 'cart'] as $action)
                <a
                    class="icon-link desktop-action"
                    href="{{ route('store.'.$action, ['locale' => $locale]) }}"
                    data-account-action="{{ $action }}"
                    aria-label="{{ __('website.shop_ui.' . $action) }}"
                    title="{{ __('website.shop_ui.' . $action) }}"
                >
                    <span class="shopping-icon">
                        <x-website.icon :name="$action"/>
                        <span class="shopping-count" data-shopping-count="{{ $action }}" aria-hidden="true" hidden></span>
                    </span>
                </a>
            @endforeach
            <a class="header-profile desktop-action" href="{{ route('login') }}" data-profile-link>
                <x-website.icon name="profile"/>
                <span data-profile-name>
                    {{ __('website.nav.office') }}
                </span>
            </a>
            <a
                class="icon-link tablet-menu"
                href="#footer-menu"
                data-open-dialog="site-menu"
                aria-label="{{ __('website.nav.menu') }}"
            >
                <x-website.icon name="menu"/>
            </a>
        </div>
    </div>
</header>
<nav class="mobile-bottom-nav" aria-label="{{ __('website.shop_ui.mobile_navigation') }}">
    <a href="#footer-menu" data-open-dialog="site-menu">
        <x-website.icon name="menu"/>
        <span>
            {{ __('website.nav.menu') }}
        </span>
    </a>
    <a href="{{ route('store.favorites', ['locale' => $locale]) }}" data-account-action="favorites" aria-label="{{ __('website.shop_ui.favorites') }}">
        <span class="shopping-icon">
            <x-website.icon name="favorites"/>
            <span class="shopping-count" data-shopping-count="favorites" aria-hidden="true" hidden></span>
        </span>
        <span>
            {{ __('website.shop_ui.favorites') }}
        </span>
    </a>
    <a
        href="{{ route('website.catalog', ['locale' => $locale]) }}"
        @if (request()->routeIs('website.catalog', 'website.category')) aria-current="page" @endif
    >
        <x-website.icon name="shop"/>
        <span>
            {{ __('website.nav.catalog') }}
        </span>
    </a>
    <a href="{{ route('store.cart', ['locale' => $locale]) }}" data-account-action="cart" aria-label="{{ __('website.shop_ui.cart') }}">
        <span class="shopping-icon">
            <x-website.icon name="cart"/>
            <span class="shopping-count" data-shopping-count="cart" aria-hidden="true" hidden></span>
        </span>
        <span>
            {{ __('website.shop_ui.cart') }}
        </span>
    </a>
    <a href="{{ route('login') }}" data-profile-link>
        <x-website.icon name="profile"/>
        <span>
            {{ __('website.shop_ui.profile') }}
        </span>
    </a>
</nav>
<dialog id="site-menu" class="site-dialog menu-drawer" aria-labelledby="site-menu-title">
    <div class="dialog-heading">
        <h2 id="site-menu-title">
            {{ __('website.nav.menu') }}
        </h2>
        <button
            class="icon-link"
            type="button"
            data-close-dialog
            aria-label="{{ __('website.experience.close') }}"
        >
            <x-website.icon name="close"/>
        </button>
    </div>
    <nav aria-label="{{ __('website.nav.menu') }}" class="drawer-navigation">
        @foreach (['home', 'about', 'catalog', 'parfume', 'self-care', 'team', 'blog', 'contacts'] as $item)
            <a
                href="{{ in_array($item, ['home', 'catalog']) ? route('website.' . $item, ['locale' => $locale]) : route('website.page', ['locale' => $locale, 'page' => $item]) }}">
                <span class="eyebrow">
                    0{{ $loop->iteration }}
                </span>
                {{ __('website.nav.' . $item) }}
            </a>
        @endforeach
    </nav>
    <a class="drawer-profile" href="{{ route('login') }}" data-profile-link>
        <x-website.icon name="profile"/>
        <span data-profile-name>
            {{ __('website.nav.office') }}
        </span>
    </a>
</dialog>
<dialog id="site-search" class="site-dialog search-dialog" aria-labelledby="site-search-title">
    <div class="dialog-heading">
        <h2 id="site-search-title">
            {{ __('website.shop_ui.search_shop') }}
        </h2>
        <button
            class="icon-link"
            type="button"
            data-close-dialog
            aria-label="{{ __('website.experience.close') }}"
        >
            <x-website.icon name="close"/>
        </button>
    </div>
    <form
        action="{{ route('website.catalog', ['locale' => $locale]) }}"
        method="get"
        class="search-dialog-form"
    >
        <label for="header-search">
            {{ __('website.catalog.search') }}
        </label>
        <div class="search-input-row">
            <input
                id="header-search"
                name="q"
                type="search"
                maxlength="120"
                placeholder="AIRIA, Renaissance…"
                class="search-input"
                data-dialog-focus
            >
            <button class="icon-link" type="submit" aria-label="{{ __('website.shop_ui.search') }}">
                <x-website.icon name="search"/>
            </button>
        </div>
        <button class="button" type="submit">
            {{ __('website.shop_ui.search_shop') }}
            <span aria-hidden="true">
                →
            </span>
        </button>
    </form>
</dialog>
<dialog
    id="shop-preview"
    class="site-dialog shop-preview"
    aria-labelledby="shop-preview-title"
    aria-describedby="shop-preview-description"
>
    <div class="dialog-heading">
        <h2 id="shop-preview-title" data-preview-title>
        </h2>
        <button
            class="icon-link"
            type="button"
            data-close-dialog
            aria-label="{{ __('website.experience.close') }}"
        >
            <x-website.icon name="close"/>
        </button>
    </div>
    <p class="eyebrow">
        {{ __('website.shop_ui.preview') }}
    </p>
    <p class="section-description" id="shop-preview-description">
        {{ __('website.shop_ui.preview_description') }}
    </p>
    <p class="preview-product" data-preview-product hidden>
    </p>
    <a class="button" href="{{ route('office') }}">
        {{ __('website.nav.office') }}
        <span aria-hidden="true">
            →
        </span>
    </a>
</dialog>
