<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\SavePackageRequest;
use App\Http\Requests\Admin\SaveUpgradeRuleRequest;
use App\Models\Package;
use App\Models\PackageUpgradeRule;
use App\Models\Product;
use App\Services\PackageService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

final class PackageController extends Controller
{
    public function index(): Response
    {
        return Inertia::render('admin/packages/index', ['packages' => Package::with('variants.products')->orderBy('id')->get(),
            'rules' => PackageUpgradeRule::with('sourceVariant.package', 'targetVariant.package', 'products')->orderBy('id')->get()]);
    }

    public function create(): Response
    {
        return Inertia::render('admin/packages/form', ['package' => null]);
    }

    public function edit(Package $package): Response
    {
        return Inertia::render('admin/packages/form', ['package' => $package->load('variants.products')]);
    }

    public function store(SavePackageRequest $request, PackageService $packages): RedirectResponse
    {
        $package = $packages->save(new Package, $request->validated());

        return to_route('admin.packages.edit', $package);
    }

    public function update(SavePackageRequest $request, Package $package, PackageService $packages): RedirectResponse
    {
        $packages->save($package, $request->validated());

        return to_route('admin.packages.edit', $package);
    }

    public function storeRule(SaveUpgradeRuleRequest $request, PackageService $packages): RedirectResponse
    {
        $packages->saveRule(new PackageUpgradeRule, $request->validated());

        return back();
    }

    public function updateRule(SaveUpgradeRuleRequest $request, PackageUpgradeRule $rule, PackageService $packages): RedirectResponse
    {
        $packages->saveRule($rule, $request->validated());

        return back();
    }

    public function products(Request $request): JsonResponse
    {
        $data = $request->validate(['q' => ['nullable', 'string', 'max:100']]);
        $products = Product::when($data['q'] ?? '', fn ($query, $term) => $query->where(function ($query) use ($term): void {
            $query->where('sku', 'ilike', '%'.$term.'%')->orWhereRaw("translations->'ru'->>'name' ILIKE ?", ['%'.$term.'%'])->orWhereRaw("translations->'uz'->>'name' ILIKE ?", ['%'.$term.'%'])->orWhereRaw("translations->'kk'->>'name' ILIKE ?", ['%'.$term.'%']);
        }))->select(['id', 'sku', 'translations', 'gallery'])->orderBy('id')->paginate(30);

        return response()->json($products);
    }
}
