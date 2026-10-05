<?php

declare(strict_types=1);

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Services\Tree\StatusService;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class StatusController extends Controller
{
    public function __construct(
        private readonly StatusService $statusService,
    ) {}

    public function index(
        Request $request,
    ): Response {
        return Inertia::render(
            'office/status/index',
            [
                'status' => $this->statusService->getOverview(
                    $request->user()->id,
                ),
            ],
        );
    }
}
