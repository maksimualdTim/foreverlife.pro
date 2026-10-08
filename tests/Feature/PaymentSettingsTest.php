<?php

declare(strict_types=1);

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\Client\Request as HttpRequest;
use Illuminate\Support\Facades\Http;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

final class PaymentSettingsTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_admin_can_update_local_payment_rates(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->patch('/office/admin/settings/payments', [
                'usd_uzs_rate' => '12250.5000',
                'usd_kzt_rate' => '505.2500',
            ])
            ->assertRedirect();

        $this->assertDatabaseHas('payment_settings', [
            'id' => 1,
            'usd_uzs_rate' => '12250.5000',
            'usd_kzt_rate' => '505.2500',
            'updated_by_user_id' => $admin->id,
        ]);
    }

    public function test_non_admin_cannot_update_payment_rates(): void
    {
        $user = User::factory()->create(['role' => 'partner']);

        $this->actingAs($user)
            ->patch('/office/admin/settings/payments', [
                'usd_uzs_rate' => '12200',
                'usd_kzt_rate' => '500',
            ])
            ->assertForbidden();

        $this->assertDatabaseHas('payment_settings', [
            'id' => 1,
            'usd_uzs_rate' => '12100.0000',
            'usd_kzt_rate' => '490.0000',
        ]);
    }

    public function test_non_positive_and_excess_precision_rates_are_rejected(): void
    {
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->from('/office/admin/settings/payments')
            ->patch('/office/admin/settings/payments', [
                'usd_uzs_rate' => '0',
                'usd_kzt_rate' => '490.12345',
            ])
            ->assertSessionHasErrors(['usd_uzs_rate', 'usd_kzt_rate']);

        $this->assertDatabaseHas('payment_settings', [
            'id' => 1,
            'usd_uzs_rate' => '12100.0000',
            'usd_kzt_rate' => '490.0000',
        ]);
    }

    public function test_admin_settings_page_displays_official_reference_rates_separately(): void
    {
        Http::fake([
            '*' => Http::response([
                ['Ccy' => 'USD', 'Nominal' => '1', 'Rate' => '11809.19', 'Date' => '08.10.2026'],
                ['Ccy' => 'KZT', 'Nominal' => '1', 'Rate' => '26.38', 'Date' => '08.10.2026'],
            ]),
        ]);
        $admin = User::factory()->create(['role' => 'admin']);

        $this->actingAs($admin)
            ->get('/office/admin/settings/payments')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('admin/settings/payments/index')
                ->where('settings.usd_uzs_rate', '12100.0000')
                ->where('settings.usd_kzt_rate', '490.0000')
                ->where('referenceRates.usd_uzs', '11809.1900')
                ->where('referenceRates.kzt_uzs', '26.3800')
                ->where('referenceRates.usd_kzt', '447.6569')
                ->where('referenceRatesUnavailable', false));

        Http::assertSent(fn (HttpRequest $request): bool => str_contains($request->url(), 'cbu.uz/ru/arkhiv-kursov-valyut/json/'));
    }
}
