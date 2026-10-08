<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use App\Services\OfficeMaintenanceService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

final class ImpersonationTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_banned_user_is_logged_out_and_cannot_access_office(): void
    {
        $user = $this->bannedUser();

        $this->actingAs($user)
            ->get('/office')
            ->assertRedirect('/login');

        $this->assertGuest();
    }

    public function test_banned_user_cannot_use_protected_office_functionality(): void
    {
        $user = $this->bannedUser();

        $this->actingAs($user)
            ->post('/office/balance/transfers', [
                'recipient_id' => '1234567',
                'amount' => '10',
            ])
            ->assertRedirect('/login');

        $this->assertGuest();
    }

    public function test_admin_can_view_banned_accounts_and_access_the_office_normally(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $banned = $this->bannedUser();

        $this->actingAs($admin)
            ->get('/office')
            ->assertInertia(fn (Assert $page) => $page
                ->component('office/index'));

        $this->get('/office/admin/users?ban=banned')
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/users/index')
                ->where('users.data.0.id', $banned->public_id)
                ->where('users.data.0.isBanned', true));
    }

    public function test_admin_can_impersonate_a_normal_user_and_exit_to_admin(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();

        $this->actingAs($admin)
            ->post(route('admin.users.impersonate', $user->public_id))
            ->assertRedirect('/office');

        $this->get('/office')
            ->assertInertia(fn (Assert $page) => $page
                ->component('office/index')
                ->where('impersonation.active', true)
                ->where('impersonation.user.publicId', $user->public_id));
        $this->assertAuthenticatedAs($user);

        $this->post('/impersonation/leave')
            ->assertRedirectToRoute('admin.users.index');
        $this->assertAuthenticatedAs($admin);
    }

    public function test_admin_can_impersonate_a_banned_user_and_return_to_admin(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $banned = $this->bannedUser();

        $this->actingAs($admin)
            ->post(route('admin.users.impersonate', $banned->public_id))
            ->assertRedirect('/office');

        $this->get('/office')
            ->assertInertia(fn (Assert $page) => $page
                ->component('office/index')
                ->where('impersonation.active', true)
                ->where('auth.user.id', $banned->id));
        $this->assertAuthenticatedAs($banned);
        $this->assertNotNull($banned->fresh()->banned_at);

        $this->post('/impersonation/leave')
            ->assertRedirectToRoute('admin.users.index');
        $this->assertAuthenticatedAs($admin);
    }

    public function test_admin_can_impersonate_a_banned_user_while_maintenance_is_enabled(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $banned = $this->bannedUser();
        app(OfficeMaintenanceService::class)->enable($admin->id);

        $this->actingAs($admin)
            ->post(route('admin.users.impersonate', $banned->public_id))
            ->assertRedirect('/office');

        $this->get('/office')
            ->assertInertia(fn (Assert $page) => $page
                ->component('office/index')
                ->where('impersonation.active', true)
                ->where('auth.user.id', $banned->id));

        $this->get('/office/settings')
            ->assertInertia(fn (Assert $page) => $page
                ->component('office/settings/index'));

        $this->post('/impersonation/leave')
            ->assertRedirectToRoute('admin.users.index');
        $this->assertAuthenticatedAs($admin);
    }

    public function test_admin_can_impersonate_a_normal_user_while_maintenance_is_enabled(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $user = User::factory()->create();
        app(OfficeMaintenanceService::class)->enable($admin->id);

        $this->actingAs($admin)
            ->post(route('admin.users.impersonate', $user->public_id))
            ->assertRedirect('/office');

        $this->get('/office')
            ->assertInertia(fn (Assert $page) => $page
                ->component('office/index')
                ->where('impersonation.active', true)
                ->where('auth.user.id', $user->id));

        $this->post('/impersonation/leave')
            ->assertRedirectToRoute('admin.users.index');
        $this->assertAuthenticatedAs($admin);
    }

    public function test_normal_user_cannot_start_or_forge_an_impersonation(): void
    {
        $user = User::factory()->create();
        $banned = $this->bannedUser();
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($user)
            ->post(route('admin.users.impersonate', $admin->public_id), [
                'impersonation.actor_id' => $admin->id,
                'is_impersonating' => true,
            ])
            ->assertForbidden();

        $this->actingAs($banned)
            ->get('/office?impersonation.actor_id='.$admin->id.'&is_impersonating=1')
            ->assertRedirect('/login');

        $this->assertGuest();
    }

    public function test_non_admin_session_actor_cannot_authorize_banned_user_impersonation(): void
    {
        $user = $this->bannedUser();
        $fakeActor = User::factory()->create(['role' => 'manager']);

        $this->withSession(['impersonation.actor_id' => $fakeActor->id])
            ->actingAs($user)
            ->get('/office')
            ->assertRedirect('/login');

        $this->assertGuest();
        $this->assertNull(session('impersonation.actor_id'));
    }

    private function bannedUser(): User
    {
        $user = User::factory()->create();
        $user->forceFill(['banned_at' => now()])->save();

        return $user;
    }
}
