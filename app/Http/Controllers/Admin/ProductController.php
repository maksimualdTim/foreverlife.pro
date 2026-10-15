<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SaveProductRequest;
use App\Models\Product;
use App\Models\ProductRegion;
use App\Services\ProductService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

class ProductController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/products/index', [
            'products' => Product::query()->with('regions')->orderByDesc('id')->paginate(20)->through(fn (Product $product): array => [
                'id' => $product->id,
                'name' => $product->translations[app()->getLocale()]['name'],
                'category' => $product->translations[app()->getLocale()]['category'],
                'image' => $product->gallery[0]['src'],
                'regions' => $product->regions->keyBy('region')->map(fn (ProductRegion $offer): array => $offer->only(['price', 'pv', 'stock']))->all(),
                'edit_url' => route('admin.products.edit', $product),
                'public_url' => route('website.product', ['locale' => app()->getLocale(), 'slug' => $product->slug]),
            ]),
            'createUrl' => route('admin.products.create'),
        ]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/products/form', [
            'product' => null,
            'saveUrl' => route('admin.products.store'),
            'indexUrl' => route('admin.products.index'),
        ]);
    }

    public function store(SaveProductRequest $request, ProductService $service): RedirectResponse
    {
        $product = $service->save(new Product, $request->validated(), $request->file('images', []));

        return redirect()->route('admin.products.edit', $product)->with('success', __('messages.productSaved'));
    }

    public function edit(Product $product): Response
    {
        return Inertia::render('admin/products/form', [
            'product' => [...$product->only(['id', 'slug', 'category_key', 'sku', 'translations', 'gallery']), 'regions' => $product->regions->keyBy('region')->map(fn (ProductRegion $offer): array => $offer->only(['price', 'pv', 'stock']))->all()],
            'saveUrl' => route('admin.products.update', $product),
            'indexUrl' => route('admin.products.index'),
        ]);
    }

    public function update(SaveProductRequest $request, Product $product, ProductService $service): RedirectResponse
    {
        $service->save($product, $request->validated(), $request->file('images', []));

        return back()->with('success', __('messages.productSaved'));
    }

    public function destroy(Product $product, ProductService $service): RedirectResponse
    {
        $service->delete($product);

        return redirect()->route('admin.products.index')->with('success', __('messages.productDeleted'));
    }
}
