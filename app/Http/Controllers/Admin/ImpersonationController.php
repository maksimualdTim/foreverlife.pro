<?php

declare(strict_types=1);

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Services\Auth\ImpersonationService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

final class ImpersonationController extends Controller
{
    public function store(
        Request $request,
        User $user,
        ImpersonationService $impersonation,
    ): RedirectResponse {
        $admin = Auth::user();

        abort_unless(
            $admin instanceof User,
            401,
        );

        $impersonation->begin($request, $admin, $user);

        return redirect('/office');
    }

    public function destroy(
        Request $request,
        ImpersonationService $impersonation,
    ): RedirectResponse {
        $impersonation->end($request);

        return redirect()
            ->route(
                'admin.users.index',
            );
    }
}
