<?php

declare(strict_types=1);

namespace Tests\Feature\Services\Tree;

use App\Models\User;
use App\Services\Tree\StatusService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\DB;
use Tests\TestCase;

class StatusServiceTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_status_progress_uses_smaller_branch_and_only_personally_sponsored_partners_with_required_rank(): void
    {
        $owner = User::factory()->create();
        DB::table('binary_tree_nodes')->insert(['user_id' => $owner->id]);
        DB::table('binary_tree_volumes')->insert(['user_id' => $owner->id, 'left_volume_with_upgrade' => '6000.01', 'right_volume_with_upgrade' => '1500.25']);
        foreach ([0, 1, 2] as $rank) {
            $partner = User::factory()->create(['sponsor_id' => $owner->id]);
            DB::table('user_rank_history')->insert(['user_id' => $partner->id, 'rank' => $rank, 'awarded_at' => now()]);
        }
        $outside = User::factory()->create();
        DB::table('user_rank_history')->insert(['user_id' => $outside->id, 'rank' => 9, 'awarded_at' => now()]);
        $result = app(StatusService::class)->getOverview($owner->id);
        $statuses = collect($result['statuses'])->keyBy('code');
        $this->assertSame('1500.25', $statuses['leader']['volume']['current']);
        $this->assertSame(3, $statuses['bronze']['partners']['current']);
        $this->assertSame(2, $statuses['silver']['partners']['current']);
        $this->assertSame(1, $statuses['gold']['partners']['current']);
        $this->assertNotContains($outside->public_id, array_column($statuses['bronze']['partners']['items'], 'publicId'));
    }
}
