<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Http\Middleware\HandleInertiaRequests;
use App\Models\LedgerAccount;
use App\Models\User;
use App\Services\OfficeMaintenanceService;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

final class OfficeMaintenanceTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_office_is_unlocked_by_default_and_uses_the_default_message(): void
    {
        $user = User::factory()->create();
        $maintenance = app(OfficeMaintenanceService::class);

        $response = $this->actingAs($user)->get('/office');

        $response->assertInertia(fn (Assert $page) => $page
            ->component('office/index'));
        $this->assertFalse($maintenance->isEnabled());
        $this->assertSame(OfficeMaintenanceService::DEFAULT_MESSAGE, $maintenance->message());
        $this->assertDatabaseHas('payment_settings', [
            'id' => 1,
            'office_maintenance_enabled' => false,
            'office_maintenance_message' => OfficeMaintenanceService::DEFAULT_MESSAGE,
        ]);
    }

    public function test_admin_can_enable_maintenance_and_save_a_custom_message(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $message = 'Ведутся технические работы, попробуйте позже.';

        $this->actingAs($admin)
            ->patch('/office/admin/settings/maintenance', [
                'enabled' => true,
                'message' => $message,
                'unexpected' => 'ignored',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('payment_settings', [
            'id' => 1,
            'office_maintenance_enabled' => true,
            'office_maintenance_message' => $message,
            'updated_by_user_id' => $admin->id,
        ]);
        $this->assertTrue(app(OfficeMaintenanceService::class)->isEnabled());
    }

    public function test_admin_can_disable_maintenance(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        app(OfficeMaintenanceService::class)->enable($admin->id);

        $this->actingAs($admin)
            ->patch('/office/admin/settings/maintenance', [
                'enabled' => false,
                'message' => OfficeMaintenanceService::DEFAULT_MESSAGE,
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('payment_settings', [
            'id' => 1,
            'office_maintenance_enabled' => false,
            'updated_by_user_id' => $admin->id,
        ]);
    }

    public function test_empty_message_falls_back_to_the_default_without_breaking_the_page(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        app(OfficeMaintenanceService::class)->updateConfiguration(true, '', $admin->id);

        $this->get('/maintenance')
            ->assertInertia(fn (Assert $page) => $page
                ->component('maintenance/index')
                ->where('message', OfficeMaintenanceService::DEFAULT_MESSAGE));
    }

    public function test_maintenance_message_is_not_interpreted_as_html(): void
    {
        $message = '<script>alert("unsafe")</script>';
        app(OfficeMaintenanceService::class)->updateConfiguration(true, $message);

        $this->get('/maintenance')
            ->assertOk()
            ->assertDontSee($message, false);
    }

    public function test_admin_settings_page_displays_the_current_maintenance_configuration(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);
        $message = 'Кабинет снова откроется через некоторое время.';
        app(OfficeMaintenanceService::class)->updateConfiguration(true, $message, $admin->id);

        $this->actingAs($admin)
            ->get('/office/admin/settings/maintenance')
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/settings/maintenance/index')
                ->where('settings.enabled', true)
                ->where('settings.message', $message));
    }

    #[DataProvider('nonAdminRoles')]
    public function test_non_admin_roles_cannot_access_office_while_maintenance_is_enabled(string $role): void
    {
        app(OfficeMaintenanceService::class)->enable();
        $user = User::factory()->create(['role' => $role]);

        $this->actingAs($user)
            ->get('/office')
            ->assertRedirectToRoute('maintenance');
    }

    /** @return array<string, array{string}> */
    public static function nonAdminRoles(): array
    {
        return [
            'partner' => ['partner'],
            'manager' => ['manager'],
            'accountant' => ['accountant'],
            'storekeeper' => ['storekeeper'],
        ];
    }

    public function test_office_endpoints_and_inertia_navigation_redirect_to_the_branded_page(): void
    {
        $message = 'Офис закрыт на обслуживание.';
        app(OfficeMaintenanceService::class)->updateConfiguration(true, $message);
        $user = User::factory()->create();
        $headers = $this->inertiaHeaders();

        $this->actingAs($user)
            ->post('/office/balance/transfers', [])
            ->assertRedirectToRoute('maintenance');

        $this->get('/api/v1/ledger/transactions')
            ->assertRedirectToRoute('maintenance');

        $this->withHeaders($headers)
            ->get('/office')
            ->assertRedirectToRoute('maintenance');

        $this->withHeaders($headers)
            ->get('/maintenance')
            ->assertOk()
            ->assertHeader('X-Inertia', 'true')
            ->assertJsonPath('component', 'maintenance/index')
            ->assertJsonPath('props.message', $message);
    }

    public function test_admin_bypasses_maintenance_for_office_admin_settings_and_office_api(): void
    {
        app(OfficeMaintenanceService::class)->enable();
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->get('/office')
            ->assertInertia(fn (Assert $page) => $page
                ->component('office/index'));

        $this->get('/office/admin/settings/maintenance')
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/settings/maintenance/index'));

        LedgerAccount::query()->create([
            'user_id' => $admin->id,
            'type' => 'user',
            'asset_code' => 'BALANCE',
        ]);

        $this->get('/api/v1/ledger/transactions')->assertOk();
    }

    public function test_maintenance_does_not_block_public_login_or_logout(): void
    {
        app(OfficeMaintenanceService::class)->enable();
        $user = User::factory()->create();

        $this->get('/login')
            ->assertInertia(fn (Assert $page) => $page
                ->component('auth/login'));

        $this->actingAs($user)
            ->delete('/logout')
            ->assertRedirect('/login');

        $this->assertGuest();
        $this->get('/uz')->assertOk();
    }

    public function test_non_admin_cannot_view_or_change_maintenance_settings(): void
    {
        $user = User::factory()->create(['role' => 'manager']);

        $this->actingAs($user)
            ->get('/office/admin/settings/maintenance')
            ->assertForbidden();

        $this->patch('/office/admin/settings/maintenance', [
            'enabled' => true,
            'message' => 'forged',
        ])->assertForbidden();

        $this->assertDatabaseHas('payment_settings', [
            'id' => 1,
            'office_maintenance_enabled' => false,
        ]);
    }

    public function test_maintenance_message_validation_rejects_text_over_two_thousand_characters(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->from('/office/admin/settings/maintenance')
            ->patch('/office/admin/settings/maintenance', [
                'enabled' => true,
                'message' => str_repeat('x', 2001),
            ])
            ->assertSessionHasErrors('message');

        $this->assertDatabaseHas('payment_settings', [
            'id' => 1,
            'office_maintenance_enabled' => false,
            'office_maintenance_message' => OfficeMaintenanceService::DEFAULT_MESSAGE,
        ]);
    }

    /** @return array<string, string> */
    private function inertiaHeaders(): array
    {
        $version = app(HandleInertiaRequests::class)->version(request());

        return [
            'X-Inertia' => 'true',
            'X-Inertia-Version' => $version ?? '',
        ];
    }
}
