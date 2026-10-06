<?php

declare(strict_types=1);

namespace Tests\Feature\Http;

use Inertia\Testing\AssertableInertia as Assert;
use PHPUnit\Framework\Attributes\TestWith;
use Tests\TestCase;

class LocaleTest extends TestCase
{
    #[TestWith(['ru'])]
    #[TestWith(['uz'])]
    #[TestWith(['kk'])]
    public function test_locale_is_shared_and_registration_offer_matches_server_locale(string $locale): void
    {
        $this->from('/register')->post('/locale', ['locale' => $locale])
            ->assertRedirect('/register')->assertSessionHas('locale', $locale)->assertCookie('locale');
        $this->get('/register')->assertInertia(fn (Assert $page) => $page->component('auth/register')
            ->where('locale', $locale)->where('offer.locale', $locale)
            ->where('offer.url', "/documents/foreverlife_public_offer_{$locale}.pdf"));
        $this->assertFileExists(public_path("documents/foreverlife_public_offer_{$locale}.pdf"));
    }

    #[TestWith(['en'])]
    #[TestWith([['ru']])]
    public function test_unsupported_locale_is_rejected_without_changing_session(mixed $locale): void
    {
        $this->withSession(['locale' => 'kk'])->post('/locale', ['locale' => $locale])->assertSessionHasErrors('locale');
        $this->assertSame('kk', session('locale'));
    }
}
