<?php

declare(strict_types=1);

namespace App\Services\Auth;

use App\Enums\UserStatus;
use App\Models\LedgerAccount;
use App\Models\User;
use App\Models\UserAgreement;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\ValidationException;

final class RegistrationService
{
    public function __construct(
        private readonly PublicIdGenerator $publicIds,

        private readonly TelegramActivationService $activations,
    ) {}

    public function register(
        array $data,
        string $locale,
        ?string $ipAddress,
        ?string $userAgent,
    ): RegistrationResult {
        return DB::transaction(
            function () use (
                $data,
                $locale,
                $ipAddress,
                $userAgent,
            ): RegistrationResult {
                /*
                 * Блокировка именно по телефону.
                 *
                 * Не даёт двум параллельным
                 * регистрациям одного телефона
                 * пройти одновременно.
                 */
                DB::select(
                    <<<'SQL'
                    SELECT pg_advisory_xact_lock(
                        hashtextextended(?, 0)
                    )
                    SQL,
                    [
                        $data['phone'],
                    ],
                );

                /*
                 * Новые дубли телефона запрещаем
                 * между ВСЕМИ market.
                 *
                 * Legacy-дубли при этом остаются.
                 */
                $phoneExists =
                    DB::table('users')
                        ->where(
                            'phone',
                            $data['phone'],
                        )
                        ->exists();

                if ($phoneExists) {
                    throw ValidationException::withMessages([
                        'phone' => 'Пользователь с таким номером уже зарегистрирован.',
                    ]);
                }

                /*
                 * Sponsor выбирается по internal id,
                 * но может быть из UZ или KZ.
                 */
                $sponsor =
                    User::query()
                        ->whereKey(
                            $data[
                                'sponsor_id'
                            ],
                        )
                        ->where(
                            'role',
                            'partner',
                        )
                        ->where(
                            'status',
                            UserStatus::Active,
                        )
                        ->first();

                if ($sponsor === null) {
                    throw ValidationException::withMessages([
                        'sponsor_id' => 'Выбранный спонсор недоступен.',
                    ]);
                }

                /*
                 * Новая учётная запись создаётся
                 * в ветке своего sponsor.
                 */
                $market =
                    $sponsor->market;

                $publicId =
                    $this->publicIds
                        ->generate(
                            $market,
                        );

                $user =
                    User::query()
                        ->create([
                            'public_id' => $publicId,

                            'market' => $market,

                            'first_name' => $data[
                                    'first_name'
                                ],

                            'last_name' => $data[
                                    'last_name'
                                ],

                            'phone' => $data[
                                    'phone'
                                ],

                            'password' => Hash::make(
                                $data[
                                    'password'
                                ],
                            ),

                            'sponsor_id' => $sponsor->id,

                            'role' => 'partner',

                            'status' => UserStatus::Pending,

                            'balance' => '0.00',
                        ]);

                $documentPath =
                    (string)
                    config(
                        sprintf(
                            'registration.offer.documents.%s',
                            $locale,
                        ),
                        config(
                            'registration.offer.documents.ru',
                        ),
                    );

                UserAgreement::query()
                    ->create([
                        'user_id' => $user->id,

                        'type' => 'public_offer',

                        'version' => (string)
                            config(
                                'registration.offer.version',
                            ),

                        'locale' => $locale,

                        'document_path' => $documentPath,

                        'accepted_at' => now(),

                        'ip_address' => $ipAddress,

                        'user_agent' => $userAgent,
                    ]);

                /*
                 * Каждый новый пользователь
                 * сразу получает ledger account.
                 */
                LedgerAccount::query()
                    ->create([
                        'user_id' => $user->id,

                        'code' => null,

                        'type' => 'user',

                        'asset_code' => 'BALANCE',

                        'created_at' => now(),
                    ]);

                $activation =
                    $this->activations
                        ->issue(
                            $user,
                        );

                return new RegistrationResult(
                    user: $user,

                    activation: $activation,
                );
            },
        );
    }
}
