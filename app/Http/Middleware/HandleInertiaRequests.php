<?php

namespace App\Http\Middleware;

use App\Services\Auth\ImpersonationService;
use Illuminate\Http\Request;
use Inertia\Middleware;

class HandleInertiaRequests extends Middleware
{
    public function __construct(
        private readonly ImpersonationService $impersonation,
    ) {}

    /**
     * The root template that's loaded on the first page visit.
     *
     * @see https://inertiajs.com/server-side-setup#root-template
     *
     * @var string
     */
    protected $rootView = 'app';

    /**
     * Determines the current asset version.
     *
     * @see https://inertiajs.com/asset-versioning
     */
    public function version(Request $request): ?string
    {
        return parent::version($request);
    }

    /**
     * Define the props that are shared by default.
     *
     * @see https://inertiajs.com/shared-data
     *
     * @return array<string, mixed>
     */
    public function share(
        Request $request,
    ): array {
        return [
            ...parent::share($request),

            'locale' => app()->getLocale(),

            'impersonation' => function () use (
                $request,
            ): array {
                $active = $this->impersonation->isActive($request);

                if (! $active) {
                    return [
                        'active' => false,
                        'user' => null,
                    ];
                }

                $user = $request->user();

                return [
                    'active' => true,

                    'user' => $user
                        ? [
                            'publicId' => $user->public_id,

                            'firstName' => $user->first_name,

                            'lastName' => $user->last_name,
                        ]
                        : null,
                ];
            },

            'auth' => [
                'user' => fn () => $request->user()
                        ? [
                            'id' => $request->user()->id,

                            'publicId' => $request->user()->public_id,

                            'firstName' => $request->user()->first_name,

                            'lastName' => $request->user()->last_name,

                            'phone' => $request->user()->phone,

                            'role' => $request->user()->role->value,
                            'market' => $request->user()->market,
                        ]
                        : null,
            ],
        ];
    }
}
