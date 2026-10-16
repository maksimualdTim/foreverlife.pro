<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Http\Requests\Storefront\CheckoutRequest;
use App\Models\CartItem;
use App\Models\Favorite;
use App\Models\Order;
use App\Models\Package;
use App\Models\PackageEntitlement;
use App\Models\PackageUpgradeRule;
use App\Models\Region;
use App\Models\User;
use App\Services\CartService;
use App\Services\OrderService;
use App\Services\ShoppingIntentService;
use App\Services\WebsiteContent;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Illuminate\Validation\ValidationException;

final class StorefrontController extends Controller
{
    public function __construct(private readonly CartService $cart, private readonly ShoppingIntentService $intents, private readonly WebsiteContent $content) {}

    public function intent(Request $request, string $locale): Response|RedirectResponse
    {
        $data = $this->actionData($request);
        $request->validate(['action' => ['required', 'in:cart,favorites']]);
        $data['action'] = $request->input('action');
        if ($request->user() === null) {
            $request->session()->put('shopping.intent', [...$data, 'locale' => $locale]);
            $request->session()->put('url.intended', route($data['action'] === 'favorites' ? 'store.favorites' : 'store.cart', ['locale' => $locale]));

            return to_route('login');
        }

        return $this->page('intent', $locale, ['intent' => $data]);
    }

    public function cart(Request $request, string $locale): Response
    {
        $this->cart->authorize($request->user());

        return $this->page('cart', $locale, ['quote' => $this->cart->quote($request->user())]);
    }

    public function add(Request $request, string $locale): JsonResponse|RedirectResponse
    {
        $this->cart->add($request->user(), $this->actionData($request));
        $url = route('store.cart', ['locale' => $locale]);

        return $request->expectsJson() ? response()->json(['url' => $url]) : redirect($url)->with('success', __('commerce.added'));
    }

    public function updateCart(Request $request, string $locale, CartItem $item): RedirectResponse
    {
        $this->cart->authorize($request->user());
        abort_unless($item->user_id === $request->user()->id, 404);
        $data = $request->validate(['quantity' => ['required', 'integer', 'min:0', 'max:10000']]);
        if ($item->type !== 'product_purchase' && (int) $data['quantity'] > 1) {
            throw ValidationException::withMessages(['quantity' => __('commerce.quantityInvalid')]);
        }
        DB::transaction(function () use ($request, $item, $data): void {
            User::whereKey($request->user()->id)->lockForUpdate()->firstOrFail();
            $item = CartItem::whereKey($item->id)->lockForUpdate()->firstOrFail();
            if ((int) $data['quantity'] === 0) {
                $item->delete();
            } else {
                $item->update(['quantity' => (int) $data['quantity']]);
            }
        });

        return to_route('store.cart', ['locale' => $locale]);
    }

    public function favorites(Request $request, string $locale): Response
    {
        $this->cart->authorize($request->user());
        $favorites = Favorite::where('user_id', $request->user()->id)->orderByDesc('id')->paginate(24);
        $products = $this->content->products($locale);
        $packages = $this->content->packages($locale);
        $cards = [];
        foreach ($favorites as $favorite) {
            $card = $favorite->product_id === null ? collect($packages)->firstWhere('id', $favorite->package_id) : collect($products)->firstWhere('id', $favorite->product_id);
            if ($card !== null) {
                $cards[] = [...$card, 'favorited' => true];
            }
        }

        return $this->page('favorites', $locale, compact('cards', 'favorites'));
    }

    public function favorite(Request $request, string $locale): JsonResponse|RedirectResponse
    {
        $data = $this->actionData($request);
        $favoriteData = $request->validate(['favorite' => ['sometimes', 'boolean']]);
        $favorite = $this->intents->favorite($request, [...$data, ...$favoriteData]);
        $url = route('store.favorites', ['locale' => $locale]);

        return $request->expectsJson() ? response()->json(['url' => $url, 'favorite' => $favorite]) : redirect($url);
    }

    public function checkout(Request $request, string $locale): Response|RedirectResponse
    {
        $this->cart->authorize($request->user());
        $quote = $this->cart->quote($request->user());
        if (! $quote['available']) {
            return to_route('store.cart', ['locale' => $locale])->withErrors(['items' => __('commerce.cartUnavailable')]);
        }

        return $this->page('checkout', $locale, ['quote' => $quote, 'regions' => Region::with('districts')->where('country', $request->user()->shoppingMarket())->orderBy('name')->get(),
            'wallets' => ['regular_balance' => $request->user()->balance, 'gift_balance' => $request->user()->gift_balance], 'idempotencyKey' => (string) Str::uuid()]);
    }

    public function store(CheckoutRequest $request, string $locale, OrderService $orders): RedirectResponse
    {
        $order = $orders->checkout($request->user(), $request->validated());

        return to_route('store.confirmation', ['locale' => $locale, 'order' => $order])->with('success', __('commerce.orderCreated'));
    }

    public function confirmation(Request $request, string $locale, Order $order): Response
    {
        abort_unless($order->user_id === $request->user()->id, 404);

        return $this->page('confirmation', $locale, ['order' => $order->load('items')]);
    }

    public function package(Request $request, string $locale, Package $package): Response
    {
        abort_unless($package->is_active, 404);
        $package->load(['variants' => fn ($query) => $query->where('is_active', true)->with('products.regions')]);
        $request->validate(['variant' => ['nullable', 'integer']]);
        $variant = $request->filled('variant') ? $package->variants->firstWhere('id', $request->integer('variant')) : $package->variants->first();
        abort_if($request->filled('variant') && $variant === null, 404);
        $card = collect($this->content->packages($locale))->firstWhere('id', $package->id);
        foreach (['uz', 'kk'] as $market) {
            $card['regions'][$market]['stock'] = $variant !== null && $variant->products->isNotEmpty() && $variant->products->every(function ($product) use ($market): bool {
                $offer = $product->regions->firstWhere('region', $market);

                return $offer !== null && $offer->stock >= $product->pivot->quantity;
            }) ? 1 : 0;
        }

        return response()->view('website.package', ['locale' => $locale, 'package' => $package, 'variant' => $variant, 'product' => $card,
            'seo' => $this->content->seo($locale, 'website.package', ['package' => $package->slug], $package->name, $package->description ?? ''),
            'breadcrumbs' => [['label' => __('website.catalog.title'), 'url' => route('website.catalog', ['locale' => $locale])], ['label' => $package->name, 'url' => route('website.package', ['locale' => $locale, 'package' => $package->slug])]]]);
    }

    public function upgrades(Request $request, string $locale, Package $package): Response
    {
        $this->cart->authorize($request->user());
        $entitlements = PackageEntitlement::with('variant.package', 'startPeriod')->where('user_id', $request->user()->id)->where('program', 'B')->whereNull('upgrade_item_id')->where('expires_at', '>', now())->get();
        $options = [];
        foreach ($entitlements as $entitlement) {
            $rules = PackageUpgradeRule::with('products', 'targetVariant.package', 'sourceVariant.package')->where('source_variant_id', $entitlement->package_variant_id)
                ->where('market', $request->user()->shoppingMarket())->where('is_active', true)->whereHas('targetVariant', fn ($query) => $query->where('is_active', true)->where('package_id', $package->id))->get();
            foreach ($rules as $rule) {
                try {
                    $item = new CartItem(['type' => 'package_upgrade', 'upgrade_rule_id' => $rule->id, 'entitlement_id' => $entitlement->id, 'quantity' => 1]);
                    $line = $this->cart->quote($request->user(), collect([$item]))['lines'][0];
                    if ($line['available']) {
                        $options[] = ['line' => $line, 'rule' => $rule, 'entitlement' => $entitlement];
                    }
                } catch (ValidationException) {
                    continue;
                }
            }
        }

        return $this->page('upgrades', $locale, compact('options', 'package'));
    }

    /** @return array<string, mixed> */
    private function actionData(Request $request): array
    {
        $favorite = $request->input('action') === 'favorites' || $request->routeIs('store.favorites.store');

        return $request->validate(['type' => ['required', 'in:product_purchase,package_purchase,package_upgrade'],
            'product_id' => ['required_if:type,product_purchase', 'nullable', 'integer', 'exists:products,id'],
            'package_id' => [Rule::requiredIf($favorite && $request->input('type') === 'package_purchase'), 'nullable', 'integer', 'exists:packages,id'],
            'package_variant_id' => [Rule::requiredIf(! $favorite && $request->input('type') === 'package_purchase'), 'nullable', 'integer', 'exists:package_variants,id'],
            'upgrade_rule_id' => ['required_if:type,package_upgrade', 'nullable', 'integer', 'exists:package_upgrade_rules,id'],
            'entitlement_id' => ['required_if:type,package_upgrade', 'nullable', 'integer', 'exists:package_entitlements,id'],
            'quantity' => ['sometimes', 'integer', 'min:1', 'max:10000']]);
    }

    /** @param array<string, mixed> $data */
    private function page(string $page, string $locale, array $data): Response
    {
        $title = __('commerce.'.$page);
        $parameters = request()->route()->parameters();
        unset($parameters['locale']);
        $seo = $this->content->seo($locale, request()->route()->getName(), $parameters, $title, $title, noindex: true);

        return response()->view('website.commerce-'.$page, [...$data, 'locale' => $locale, 'seo' => $seo, 'breadcrumbs' => [['label' => $title, 'url' => request()->url()]]])
            ->header('Cache-Control', 'private, no-store, max-age=0')->header('Vary', 'Cookie')->header('X-Robots-Tag', 'noindex');
    }
}
