<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\UpdateOfficeMaintenanceSettingsRequest;
use App\Services\OfficeMaintenanceService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class OfficeMaintenanceSettingsController extends Controller
{
    public function index(OfficeMaintenanceService $maintenance): Response
    {
        return Inertia::render('admin/settings/maintenance/index', [
            'settings' => $maintenance->configuration(),
        ]);
    }

    public function update(
        UpdateOfficeMaintenanceSettingsRequest $request,
        OfficeMaintenanceService $maintenance,
    ): RedirectResponse {
        $data = $request->validated();

        $maintenance->updateConfiguration(
            $request->boolean('enabled'),
            $data['message'] ?? null,
            $request->user()?->id,
        );

        return back();
    }
}
