<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\District;
use App\Models\Region;
use Illuminate\Database\QueryException;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

final class GeographyController extends Controller
{
    public function index(Request $request): Response
    {
        $data = $request->validate(['country' => ['nullable', 'in:UZ,KZ'], 'region_id' => ['nullable', 'integer', 'exists:regions,id']]);
        $country = $data['country'] ?? 'UZ';

        return Inertia::render('admin/geography/index', ['country' => $country, 'regions' => Region::where('country', $country)->orderBy('name')->get(),
            'districts' => District::with('region')->where('country', $country)->when($data['region_id'] ?? null, fn ($query, $id) => $query->where('region_id', $id))->orderBy('name')->paginate(30)->withQueryString(), 'regionId' => $data['region_id'] ?? null]);
    }

    public function storeRegion(Request $request): RedirectResponse
    {
        Region::create($request->validate(['country' => ['required', 'in:UZ,KZ'], 'name' => ['required', 'string', 'max:255']]));

        return back();
    }

    public function updateRegion(Request $request, Region $region): RedirectResponse
    {
        $region->update($request->validate(['name' => ['required', 'string', 'max:255']]));

        return back();
    }

    public function storeDistrict(Request $request): RedirectResponse
    {
        $data = $request->validate(['region_id' => ['required', 'integer', 'exists:regions,id'], 'name' => ['required', 'string', 'max:255']]);
        District::create([...$data, 'country' => Region::findOrFail($data['region_id'])->country]);

        return back();
    }

    public function updateDistrict(Request $request, District $district): RedirectResponse
    {
        $district->update($request->validate(['name' => ['required', 'string', 'max:255']]));

        return back();
    }

    public function deleteRegion(Region $region): RedirectResponse
    {
        return $this->delete($region);
    }

    public function deleteDistrict(District $district): RedirectResponse
    {
        return $this->delete($district);
    }

    private function delete(Region|District $record): RedirectResponse
    {
        try {
            DB::transaction(fn () => $record->delete());
        } catch (QueryException $exception) {
            if ($exception->getCode() !== '23503') {
                throw $exception;
            }
            throw ValidationException::withMessages(['geography' => __('commerce.geographyInUse')]);
        }

        return back();
    }
}
