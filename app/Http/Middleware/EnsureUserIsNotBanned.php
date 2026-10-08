<?php

declare(strict_types=1);

namespace App\Http\Middleware;

use App\Models\User;
use App\Services\Auth\ImpersonationService;
use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

final class EnsureUserIsNotBanned
{
    public function __construct(
        private readonly ImpersonationService $impersonation,
    ) {}

    public function handle(
        Request $request,
        Closure $next,
    ): Response {
        $user = $request->user();

        if (! $user instanceof User) {
            return $next($request);
        }

        $isAuthorizedImpersonation = $this->impersonation->isActive($request);

        if ($this->impersonation->hasSession($request) && ! $isAuthorizedImpersonation) {
            $this->impersonation->clear($request);
        }

        if ($user->banned_at === null || $isAuthorizedImpersonation) {
            return $next($request);
        }

        Auth::logout();
        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return redirect()->route('login');
    }
}
