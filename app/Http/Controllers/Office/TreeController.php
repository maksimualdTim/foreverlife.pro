<?php

declare(strict_types=1);

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Services\Tree\TreeService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

class TreeController extends Controller
{
    public function __construct(
        private readonly TreeService $treeService,
    ) {}

    public function index(
        Request $request,
    ): Response {
        return Inertia::render(
            'office/tree/index',
            [
                'placed' => $this->treeService
                    ->isPlaced(
                        $request->user()->id,
                    ),
            ],
        );
    }

    public function subtree(
        Request $request,
    ): JsonResponse {
        $validated =
            $request->validate([
                'public_id' => [
                    'required',
                    'string',
                    'max:8',
                ],

                'depth' => [
                    'nullable',
                    'integer',
                    'min:0',
                    'max:5',
                ],
            ]);

        return response()->json([
            'tree' => $this->treeService
                ->getTree(
                    currentUserId: $request
                        ->user()
                        ->id,

                    publicId: $validated[
                            'public_id'
                        ],

                    depth: (int) (
                        $validated[
                            'depth'
                        ] ?? 2
                    ),
                ),
        ]);
    }

    public function search(
        Request $request,
    ): JsonResponse {
        $validated =
            $request->validate([
                'q' => [
                    'required',
                    'string',
                    'max:100',
                ],

                'limit' => [
                    'nullable',
                    'integer',
                    'min:1',
                    'max:50',
                ],
            ]);

        return response()->json([
            'items' => $this->treeService
                ->search(
                    currentUserId: $request
                        ->user()
                        ->id,

                    query: $validated['q'],

                    limit: (int) (
                        $validated[
                            'limit'
                        ] ?? 10
                    ),
                ),
        ]);
    }
}
