<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class SetWebsiteLocale
{
    public function handle(Request $request, Closure $next): Response
    {
        $previousLocale = app()->getLocale();
        $locale = (string) $request->route('locale');
        app()->setLocale($locale);

        try {
            if (str_ends_with($request->getPathInfo(), '/')) {
                return redirect(rtrim($request->url(), '/').($request->getQueryString() ? '?'.$request->getQueryString() : ''), 301);
            }

            $response = $next($request);
            $response->headers->set('Content-Language', $locale);

            if ($request->routeIs('store.*')) {
                $response->headers->set('Cache-Control', 'private, no-store, max-age=0');
                $response->headers->set('Vary', 'Cookie');
            } elseif ($response->getStatusCode() === 200) {
                $hasRegionalPrices = $request->routeIs('website.home', 'website.catalog', 'website.category', 'website.product', 'website.package')
                    || in_array($request->route('page'), ['parfume', 'self-care'], true);
                $response->setPublic()->setMaxAge($hasRegionalPrices ? 0 : 300)->setEtag(hash('sha256', $response->getContent()));
                $response->isNotModified($request);
            }

            return $response;
        } finally {
            app()->setLocale($previousLocale);
        }
    }
}
