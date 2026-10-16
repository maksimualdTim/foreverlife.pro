<?php

declare(strict_types=1);

namespace App\Http\Controllers\Office;

use App\Http\Controllers\Controller;
use App\Models\UserPeriodActivity;
use App\Services\ActivityPeriodService;
use App\Services\OutboxService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

final class DashboardController extends Controller
{
    public function __invoke(Request $request, ActivityPeriodService $periods, OutboxService $outbox): Response
    {
        $period = $periods->at();
        $user = $request->user();
        $activity = UserPeriodActivity::where('user_id', $user->id)->where('activity_period_id', $period->id)->first();
        if ($user->isPartner() && $activity === null) {
            DB::transaction(fn () => $outbox->record('projection:dashboard:'.$period->id.':'.$user->id, 'recalculate', ['period_id' => $period->id, 'user_id' => $user->id]));
        }

        return Inertia::render('office/index', ['period' => $period, 'activity' => $activity, 'rankVolumes' => DB::table('binary_tree_volumes')->where('user_id', $user->id)->first(),
            'wallets' => ['regular_balance' => $user->balance, 'gift_balance' => $user->gift_balance], 'rank' => (int) $user->current_rank]);
    }
}
