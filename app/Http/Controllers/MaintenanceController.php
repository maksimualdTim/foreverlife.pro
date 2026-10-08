<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Services\OfficeMaintenanceService;
use Illuminate\Http\RedirectResponse;
use Inertia\Inertia;
use Inertia\Response;

final class MaintenanceController extends Controller
{
    public function show(OfficeMaintenanceService $maintenance): Response|RedirectResponse
    {
        if (! $maintenance->isEnabled()) {
            return redirect()->route('office');
        }

        return Inertia::render('maintenance/index', [
            'message' => $maintenance->message(),
        ]);
    }
}
