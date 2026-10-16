<x-website.layout :locale="$locale" :seo="$seo" :breadcrumbs="$breadcrumbs">
<section class="site-container shopping-page"><div class="shopping-empty"><h1>{{ __('commerce.intent') }}</h1><form method="post" action="{{ route($intent['action'] === 'favorites' ? 'store.favorites.store' : 'store.cart.add', ['locale' => $locale]) }}">@csrf @foreach ($intent as $key => $value)@if ($key !== 'action')<input type="hidden" name="{{ $key }}" value="{{ $value }}">@endif @endforeach<button class="button">{{ __('commerce.'.$intent['action']) }} →</button></form></div></section>
</x-website.layout>
