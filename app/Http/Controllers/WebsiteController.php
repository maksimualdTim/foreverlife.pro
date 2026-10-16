<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\WebsiteContent;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Pagination\LengthAwarePaginator;
use Illuminate\Support\Arr;

final class WebsiteController extends Controller
{
    public function __construct(private readonly WebsiteContent $content) {}

    public function redirectHome(Request $request): RedirectResponse
    {
        $locale = config('website.default_locale');
        $id = $request->query('p', $request->query('page_id'));

        if (is_scalar($id)) {
            foreach (config('website.products') as $slug => $product) {
                if ((string) $product['id'] === (string) $id) {
                    return redirect()->route('website.product', compact('locale', 'slug'), 301);
                }
            }

            foreach (config('website.articles') as $slug => $article) {
                if ((string) $article['id'] === (string) $id) {
                    return redirect()->route('website.article', compact('locale', 'slug'), 301);
                }
            }

            $page = [2 => 'parfume', 106 => 'self-care', 147 => 'about', 167 => 'team', 388 => 'blog'][(int) $id] ?? null;
            if ($page) {
                return redirect()->route('website.page', compact('locale', 'page'), 301);
            }
        }

        $section = $request->query('fl');
        $anchors = ['0' => '', '1' => '#collections', '2' => '#team', '3' => '#partners', '4' => '#process', '5' => '#news', '6' => '#contacts'];
        $anchor = is_scalar($section) ? ($anchors[(string) $section] ?? '') : '';

        $locale = $this->preferredLocale($request);

        return redirect(route('website.home', ['locale' => $locale]).$anchor)
            ->header('Cache-Control', 'private, no-store, max-age=0')
            ->header('Vary', 'Cookie');
    }

    public function redirectCatalog(Request $request): RedirectResponse
    {
        return redirect()->route('website.catalog', [
            'locale' => $this->preferredLocale($request),
            ...$this->catalogQueryParameters($request),
        ])->header('Cache-Control', 'private, no-store, max-age=0')
            ->header('Vary', 'Cookie');
    }

    public function home(string $locale): Response
    {
        $products = $this->content->products($locale);

        return response()->view('website.home', [
            'locale' => $locale,
            'seo' => $this->content->seo($locale, 'website.home', [], __('website.home.title'), __('website.home.description')),
            'breadcrumbs' => [],
            'featured' => array_values(Arr::only($products, ['airia', 'by-guli', 'forever-life-essence', 'forever-life-sunset'])),
            'articles' => $this->content->articles($locale),
        ]);
    }

    public function page(string $locale, string $page): Response
    {
        $data = trans('website.pages.'.$page);
        $products = $this->content->products($locale);
        $featuredSlugs = [
            'parfume' => ['airia', 'by-guli', 'enigma'],
            'self-care' => ['forever-life-essence', 'forever-life-renaissance-toner', 'forever-life-sunset'],
        ][$page] ?? [];

        return response()->view('website.page', [
            'locale' => $locale,
            'page' => $page,
            'data' => $data,
            'seo' => $this->content->seo($locale, 'website.page', compact('page'), $data['title'], $data['description']),
            'breadcrumbs' => [['label' => $data['title'], 'url' => route('website.page', compact('locale', 'page'))]],
            'products' => array_values(Arr::only($products, $featuredSlugs)),
            'articles' => $this->content->articles($locale),
        ]);
    }

    public function catalog(Request $request, string $locale, ?string $type = null): Response|RedirectResponse
    {
        $query = $request->query('q', '');
        $selectedType = $type ?? $request->query('type', '');
        $page = $request->query('page', '1');
        abort_unless(is_string($query) && mb_strlen($query) <= 120, 404);
        abort_unless(is_string($selectedType) && in_array($selectedType, ['', 'perfumery', 'cosmetics', 'packages'], true), 404);
        abort_unless(is_scalar($page) && preg_match('/^[1-9][0-9]{0,5}$/D', (string) $page), 404);
        $query = trim($query);

        if ($type === null && $selectedType !== '') {
            return redirect()->route('website.category', ['locale' => $locale, 'type' => $selectedType, ...array_filter(['q' => $query, 'page' => (int) $page > 1 ? $page : null])], 301);
        }

        $products = array_values(array_filter([...array_values($this->content->packages($locale)), ...array_values($this->content->products($locale))], fn (array $product): bool => ($selectedType === '' || $product['type'] === $selectedType)
            && ($query === '' || str_contains(mb_strtolower($product['name']), mb_strtolower($query)))));
        $paginator = new LengthAwarePaginator(array_slice($products, ((int) $page - 1) * 12, 12), count($products), 12, (int) $page, ['path' => $request->url(), 'query' => array_filter(['q' => $query])]);
        abort_if((int) $page > $paginator->lastPage(), 404);
        $title = $selectedType ? __('website.types.'.$selectedType) : __('website.catalog.title');
        $parameters = $type ? ['type' => $type] : [];
        $url = route($type ? 'website.category' : 'website.catalog', ['locale' => $locale, ...$parameters]);

        return response()->view('website.catalog', [
            'locale' => $locale,
            'products' => $paginator,
            'query' => $query,
            'selectedType' => $selectedType,
            'title' => $title,
            'seo' => $this->content->seo($locale, $type ? 'website.category' : 'website.catalog', $parameters, $title, __($type ? 'website.category_descriptions.'.$type : 'website.catalog.description'), noindex: $query !== '' || (int) $page > 1 || count(array_diff(array_keys($request->query()), ['q', 'type', 'page'])) > 0),
            'breadcrumbs' => [['label' => __('website.catalog.title'), 'url' => route('website.catalog', compact('locale'))], ...($type ? [['label' => $title, 'url' => $url]] : [])],
        ]);
    }

    public function product(string $locale, string $slug): Response
    {
        $products = $this->content->products($locale);
        if (! isset($products[$slug])) {
            return $this->notFound($locale);
        }
        $product = $products[$slug];

        return response()->view('website.product', [
            'locale' => $locale,
            'product' => $product,
            'seo' => $this->content->seo($locale, 'website.product', compact('slug'), $product['name'].' · '.$product['subtitle'], $product['name'].': '.$product['description'], $product['images'][0]),
            'breadcrumbs' => [
                ['label' => __('website.catalog.title'), 'url' => route('website.catalog', compact('locale'))],
                ['label' => $product['category'], 'url' => route('website.category', ['locale' => $locale, 'type' => $product['type']])],
                ['label' => $product['name'], 'url' => route('website.product', compact('locale', 'slug'))],
            ],
            'related' => array_slice(array_values(array_filter($products, fn (array $related): bool => $related['type'] === $product['type'] && $related['slug'] !== $slug)), 0, 4),
        ]);
    }

    public function article(string $locale, string $slug): Response
    {
        $articles = $this->content->articles($locale);
        if (! isset($articles[$slug])) {
            return $this->notFound($locale);
        }
        $article = $articles[$slug];

        return response()->view('website.article', [
            'locale' => $locale,
            'article' => $article,
            'seo' => $this->content->seo($locale, 'website.article', compact('slug'), $article['title'], $article['excerpt'], $article['images'][0]),
            'breadcrumbs' => [['label' => __('website.nav.blog'), 'url' => route('website.page', ['locale' => $locale, 'page' => 'blog'])], ['label' => $article['title'], 'url' => route('website.article', compact('locale', 'slug'))]],
        ]);
    }

    public function notFound(string $locale): Response
    {
        return response()->view('website.not-found', [
            'locale' => $locale,
            'seo' => $this->content->seo($locale, 'website.home', [], __('website.not_found'), __('website.not_found_description'), noindex: true),
            'breadcrumbs' => [],
        ], 404);
    }

    public function legacy(Request $request): RedirectResponse
    {
        $path = trim(rawurldecode($request->path()), '/');
        $locale = 'ru';
        if (preg_match('/^(uz|ru|kk)\//', $path, $match)) {
            $locale = $match[1];
            $path = substr($path, 3);
        }
        $mapping = config('website.redirects')[$path];
        $parameters = $mapping['parameters'];
        if (str_starts_with($mapping['route'], 'website.') || str_starts_with($mapping['route'], 'store.')) {
            $parameters['locale'] = $locale;
        }
        if ($mapping['route'] === 'website.catalog') {
            $parameters += $this->catalogQueryParameters($request);
        }

        return redirect()->route($mapping['route'], $parameters, 301);
    }

    private function preferredLocale(Request $request): string
    {
        foreach ([$request->session()->get('locale'), $request->cookie('locale')] as $locale) {
            if (in_array($locale, config('website.locales'), true)) {
                return $locale;
            }
        }

        return config('website.default_locale');
    }

    /**
     * @return array<string, bool|float|int|string>
     */
    private function catalogQueryParameters(Request $request): array
    {
        $parameters = array_filter(Arr::only($request->query(), ['q', 'type', 'page']), 'is_scalar');
        $productType = $request->query('product_type');
        if (! isset($parameters['type']) && is_string($productType) && in_array($productType, ['perfumery', 'cosmetics'], true)) {
            $parameters['type'] = $productType;
        }

        return $parameters;
    }

    public function sitemap(): Response
    {
        return response()->view('website.sitemap', [
            'products' => $this->content->products(config('website.default_locale')),
            'articles' => config('website.articles'),
            'pages' => ['about', 'team', 'parfume', 'self-care', 'blog', 'contacts'],
        ])->header('Content-Type', 'application/xml; charset=UTF-8')->setPublic()->setMaxAge(3600);
    }

    public function legacyMedia(string $path): RedirectResponse
    {
        $destination = config('website.media_redirects')['wp-content/uploads/'.rawurldecode($path)] ?? null;
        abort_if($destination === null, 404);

        return redirect(asset($destination), 301);
    }

    public function robots(): Response
    {
        $sitemap = route('website.sitemap');

        return response("User-agent: *\nDisallow: /office\nDisallow: /login\nDisallow: /register\nDisallow: /api/\nDisallow: /maintenance\nSitemap: {$sitemap}\n")
            ->header('Content-Type', 'text/plain; charset=UTF-8')->setPublic()->setMaxAge(3600);
    }
}
