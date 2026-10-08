<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Enums\UserRole;
use App\Models\User;
use App\Services\Auth\ImpersonationService;
use App\Services\OfficeMaintenanceService;
use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

final class EnsureOfficeIsAvailable
{
    public function __construct(
        private readonly OfficeMaintenanceService $maintenance,
        private readonly ImpersonationService $impersonation,
    ) {}

    public function handle(
        Request $request,
        Closure $next,
    ): Response {
        $user = $request->user();

        if (
            ! $this->maintenance->isEnabled() ||
            ($user instanceof User && $user->role === UserRole::Admin) ||
            $this->impersonation->isActive($request)
        ) {
            return $next($request);
        }

        return redirect()->route('maintenance');
    }
}
