<?php

declare(strict_types=1);

namespace App\Services\Migration;

use Brick\Math\BigDecimal;
use Carbon\CarbonImmutable;
use Closure;
use Illuminate\Database\Connection;
use Illuminate\Support\Facades\DB;
use RuntimeException;
use Throwable;

class LegacyImporter
{
    private const LEGACY_PARTNER_GROUP = 1;

    private Connection $legacy;

    private Connection $target;

    private Closure $logger;

    public function __construct()
    {
        $this->legacy = DB::connection('legacy_uz');
        $this->target = DB::connection('pgsql');

        $this->logger = static function (): void {
            //
        };
    }

    public function run(
        ?callable $logger = null,
    ): array {
        if ($logger !== null) {
            $this->logger = Closure::fromCallable($logger);
        }

        $this->log('Loading legacy packages...');

        $packages = $this->loadPackages();

        $this->log(
            sprintf(
                'Loaded %d legacy packages.',
                count($packages),
            ),
        );

        $this->log('Loading legacy users...');

        $users = $this->loadUsers();

        $this->log(
            sprintf(
                'Loaded %d legacy users.',
                count($users),
            ),
        );

        $this->log('Loading legacy ranks...');

        $ranks = $this->loadRanks();

        $this->log(
            sprintf(
                'Loaded %d legacy ranks.',
                count($ranks),
            ),
        );

        $this->target->beginTransaction();

        try {
            /*
             * Must be the first statement after BEGIN.
             */
            $this->target->statement(
                'SET TRANSACTION ISOLATION LEVEL SERIALIZABLE',
            );

            $this->ensureTargetEmpty();

            $this->log('Importing users...');

            $mapping = $this->importUsers(
                $users,
            );

            $this->log('Importing sponsors...');

            $this->importSponsors(
                $users,
                $mapping,
            );

            $this->log('Importing ranks...');

            $this->importRanks(
                $ranks,
                $mapping,
            );

            $this->log('Building binary tree...');

            $nodes = $this->buildTree(
                $users,
                $mapping,
                $packages,
            );

            $this->log('Calculating upgrade volumes...');

            $this->calculateVolumes(
                $nodes,
            );

            $this->log('Persisting binary tree...');

            $this->persistTree(
                $nodes,
            );

            $this->target->commit();
        } catch (Throwable $e) {
            $this->target->rollBack();

            throw $e;
        }

        return $this->buildReport(
            $users,
            $nodes,
        );
    }

    private function loadPackages(): array
    {
        $rows = $this->legacy->select(
            <<<'SQL'
            SELECT
                id,
                name,
                CAST(sum AS CHAR) AS volume
            FROM bolimlarga
            SQL,
        );

        $packages = [];

        foreach ($rows as $row) {
            $volume = $this->decimal(
                (string) $row->volume,
                sprintf(
                    'package_id=%d',
                    $row->id,
                ),
            );

            if (
                $volume->compareTo(
                    BigDecimal::of('0'),
                ) < 0
            ) {
                throw new RuntimeException(
                    sprintf(
                        'Negative package volume: package_id=%d volume=%s',
                        $row->id,
                        $volume,
                    ),
                );
            }

            $packages[(int) $row->id] = [
                'id' => (int) $row->id,
                'name' => (string) $row->name,
                'volume' => $volume,
            ];
        }

        return $packages;
    }

    private function loadUsers(): array
    {
        $rows = $this->legacy->select(
            <<<'SQL'
            SELECT
                id,

                `key` AS legacy_key,
                `group` AS legacy_group,

                COALESCE(username, '') AS first_name,
                COALESCE(userfam, '') AS last_name,
                COALESCE(login, '') AS phone,

                COALESCE(password, '') AS password_hash,

                COALESCE(ban, 1) AS ban,
                COALESCE(ref, 0) AS sponsor_key,
                COALESCE(reg_date, 0) AS registered_at,

                COALESCE(
                    CAST(sum AS CHAR),
                    '0'
                ) AS balance,

                COALESCE(
                    CAST(chap AS CHAR),
                    '0'
                ) AS left_key,

                COALESCE(
                    CAST(ong AS CHAR),
                    '0'
                ) AS right_key,

                COALESCE(
                    CAST(chap_w AS CHAR),
                    '0'
                ) AS consumed_volume_without_upgrade,

                COALESCE(
                    CAST(vip AS CHAR),
                    '0'
                ) AS vip_id

            FROM users

            WHERE `key` > 0

            ORDER BY id
            SQL,
        );

        $users = [];
        $seenKeys = [];

        foreach ($rows as $row) {
            $key = (int) $row->legacy_key;

            if ($key <= 0) {
                throw new RuntimeException(
                    sprintf(
                        'Legacy user has invalid key: id=%d key=%d',
                        $row->id,
                        $key,
                    ),
                );
            }

            if (isset($seenKeys[$key])) {
                throw new RuntimeException(
                    sprintf(
                        'Duplicate legacy key=%d users=%d,%d',
                        $key,
                        $seenKeys[$key],
                        $row->id,
                    ),
                );
            }

            $seenKeys[$key] = (int) $row->id;

            $users[] = [
                'id' => (int) $row->id,
                'key' => $key,

                'group' => (int) $row->legacy_group,

                'first_name' => trim(
                    (string) $row->first_name,
                ),

                'last_name' => trim(
                    (string) $row->last_name,
                ),

                'phone' => trim(
                    (string) $row->phone,
                ),

                'password_hash' => (string) $row->password_hash,

                /*
                 * Legacy:
                 * ban = 1 means NOT banned.
                 */
                'banned' => (int) $row->ban !== 1,

                'sponsor_key' => (int) $row->sponsor_key,

                'registered_at' => (int) $row->registered_at,

                'balance' => $this->decimal(
                    (string) $row->balance,
                    sprintf(
                        'balance user_key=%d',
                        $key,
                    ),
                ),

                'left_key' => $this->parseLegacyKey(
                    (string) $row->left_key,
                ),

                'right_key' => $this->parseLegacyKey(
                    (string) $row->right_key,
                ),

                'consumed_volume_without_upgrade' => $this->decimal(
                    (string) $row->consumed_volume_without_upgrade,
                    sprintf(
                        'consumed volume user_key=%d',
                        $key,
                    ),
                ),

                'vip_id' => $this->parseLegacyInteger(
                    (string) $row->vip_id,
                ),
            ];
        }

        return $users;
    }

    private function loadRanks(): array
    {
        $rows = $this->legacy->select(
            <<<'SQL'
            SELECT
                ranked.user_key,
                ranked.rank,
                ranked.awarded_at

            FROM (
                SELECT
                    u.`key` AS user_key,
                    urh.rank,
                    urh.awarded_at,

                    ROW_NUMBER() OVER (
                        PARTITION BY urh.user_id
                        ORDER BY
                            urh.awarded_at DESC,
                            urh.id DESC
                    ) AS row_num

                FROM user_rank_history urh

                INNER JOIN users u
                    ON u.id = urh.user_id

                WHERE u.`key` > 0
            ) ranked

            WHERE ranked.row_num = 1
            SQL,
        );

        $ranks = [];

        foreach ($rows as $row) {
            $rank = (int) $row->rank;

            if (
                $rank < -1
                || $rank > 9
            ) {
                throw new RuntimeException(
                    sprintf(
                        'Invalid legacy rank: user_key=%d rank=%d',
                        $row->user_key,
                        $rank,
                    ),
                );
            }

            $ranks[] = [
                'user_key' => (int) $row->user_key,

                'rank' => $rank,

                'awarded_at' => (int) $row->awarded_at,
            ];
        }

        return $ranks;
    }

    private function importUsers(
        array $users,
    ): array {
        $mapping = [];

        foreach ($users as $user) {
            $role = $this->legacyRole(
                $user['group'],
            );

            $publicId = (string) $user['key'];

            if (strlen($publicId) > 8) {
                throw new RuntimeException(
                    sprintf(
                        'Legacy public ID exceeds VARCHAR(8): key=%d',
                        $user['key'],
                    ),
                );
            }

            $status = $user['banned']
                ? 'blocked'
                : 'active';

            $activatedAt =
                $this->legacyTimestamp(
                    $user['registered_at'],
                );

            /*
             * IMPORTANT:
             * Query Builder is intentional here.
             *
             * Do not use User::create(), otherwise the
             * "hashed" model cast would hash this value again.
             */
            $targetUserId = $this->target
                ->table('users')
                ->insertGetId(
                    [
                        'public_id' => $publicId,

                        'first_name' => $user['first_name'],

                        'last_name' => $user['last_name'],

                        'phone' => '+'.$user['phone'],

                        'password' => $this->legacyPasswordHash(
                            $user['password_hash'],
                        ),

                        'role' => $role,
                        'status' => $status,

                        /*
                         * Deliberately NOT migrated.
                         *
                         * Old Telegram IDs cannot be
                         * trusted as proof of ownership.
                         */
                        'telegram_user_id' => null,

                        'balance' => (string) $user['balance'],

                        'activated_at' => $activatedAt,

                        'created_at' => $activatedAt,

                        'updated_at' => CarbonImmutable::now(),
                    ],
                    'id',
                );

            $mapping[$user['key']] =
                (int) $targetUserId;
        }

        return $mapping;
    }

    private function importSponsors(
        array $users,
        array $mapping,
    ): void {
        foreach ($users as $user) {
            $sponsorKey =
                $user['sponsor_key'];

            if ($sponsorKey <= 0) {
                continue;
            }

            $userId =
                $mapping[$user['key']]
                ?? null;

            if ($userId === null) {
                throw new RuntimeException(
                    sprintf(
                        'User mapping not found: key=%d',
                        $user['key'],
                    ),
                );
            }

            $sponsorId =
                $mapping[$sponsorKey]
                ?? null;

            if ($sponsorId === null) {
                throw new RuntimeException(
                    sprintf(
                        'Sponsor mapping not found: user_key=%d sponsor_key=%d',
                        $user['key'],
                        $sponsorKey,
                    ),
                );
            }

            if ($userId === $sponsorId) {
                throw new RuntimeException(
                    sprintf(
                        'User references itself as sponsor: key=%d',
                        $user['key'],
                    ),
                );
            }

            $affected = $this->target
                ->table('users')
                ->where('id', $userId)
                ->update([
                    'sponsor_id' => $sponsorId,
                    'updated_at' => CarbonImmutable::now(),
                ]);

            if ($affected !== 1) {
                throw new RuntimeException(
                    sprintf(
                        'Unexpected sponsor update count: user_key=%d rows=%d',
                        $user['key'],
                        $affected,
                    ),
                );
            }
        }
    }

    private function importRanks(
        array $ranks,
        array $mapping,
    ): void {
        foreach ($ranks as $rank) {
            $userId =
                $mapping[$rank['user_key']]
                ?? null;

            if ($userId === null) {
                throw new RuntimeException(
                    sprintf(
                        'User mapping not found for rank: legacy_key=%d',
                        $rank['user_key'],
                    ),
                );
            }

            $this->target
                ->table('user_rank_history')
                ->insert([
                    'user_id' => $userId,

                    'rank' => $rank['rank'],

                    'awarded_at' => CarbonImmutable::createFromTimestamp(
                        $rank['awarded_at'],
                    ),

                    'created_at' => CarbonImmutable::now(),
                ]);
        }
    }

    private function buildTree(
        array $users,
        array $mapping,
        array $packages,
    ): array {
        $nodes = [];

        foreach ($users as $user) {
            if (
                $user['group']
                !== self::LEGACY_PARTNER_GROUP
            ) {
                continue;
            }

            $targetUserId =
                $mapping[$user['key']]
                ?? null;

            if ($targetUserId === null) {
                throw new RuntimeException(
                    sprintf(
                        'Target user mapping not found: legacy_key=%d',
                        $user['key'],
                    ),
                );
            }

            $ownVolume =
                BigDecimal::of('0');

            if ($user['vip_id'] > 0) {
                $package =
                    $packages[$user['vip_id']]
                    ?? null;

                if ($package === null) {
                    throw new RuntimeException(
                        sprintf(
                            'Package not found: user_key=%d vip=%d',
                            $user['key'],
                            $user['vip_id'],
                        ),
                    );
                }

                $ownVolume =
                    $package['volume'];
            }

            $nodes[$user['key']] = [
                'legacy' => $user,

                'target_user_id' => $targetUserId,

                'parent_key' => 0,
                'position' => null,

                'own_upgrade_volume' => $ownVolume,

                'left_upgrade_volume' => BigDecimal::of('0'),

                'right_upgrade_volume' => BigDecimal::of('0'),

                'subtree_upgrade_volume' => BigDecimal::of('0'),
            ];
        }

        foreach ($nodes as $key => $node) {
            $legacy = $node['legacy'];

            if ($legacy['left_key'] > 0) {
                $this->attachChild(
                    $nodes,
                    $key,
                    $legacy['left_key'],
                    'left',
                );
            }

            if ($legacy['right_key'] > 0) {
                $this->attachChild(
                    $nodes,
                    $key,
                    $legacy['right_key'],
                    'right',
                );
            }
        }

        return $nodes;
    }

    private function attachChild(
        array &$nodes,
        int $parentKey,
        int $childKey,
        string $position,
    ): void {
        if ($parentKey === $childKey) {
            throw new RuntimeException(
                sprintf(
                    'Self reference: user_key=%d position=%s',
                    $parentKey,
                    $position,
                ),
            );
        }

        if (! isset($nodes[$childKey])) {
            throw new RuntimeException(
                sprintf(
                    'Binary child not found: parent_key=%d child_key=%d position=%s',
                    $parentKey,
                    $childKey,
                    $position,
                ),
            );
        }

        if (
            $nodes[$childKey]['parent_key']
            !== 0
        ) {
            throw new RuntimeException(
                sprintf(
                    'Binary node has multiple parents: child_key=%d existing_parent=%d new_parent=%d',
                    $childKey,
                    $nodes[$childKey]['parent_key'],
                    $parentKey,
                ),
            );
        }

        $nodes[$childKey]['parent_key'] =
            $parentKey;

        $nodes[$childKey]['position'] =
            $position;
    }

    private function calculateVolumes(
        array &$nodes,
    ): void {
        /*
         * 0 = unvisited
         * 1 = visiting
         * 2 = done
         */
        $state = [];

        foreach (array_keys($nodes) as $key) {
            $this->calculateNodeVolume(
                $key,
                $nodes,
                $state,
            );
        }
    }

    private function calculateNodeVolume(
        int $key,
        array &$nodes,
        array &$state,
    ): BigDecimal {
        if (! isset($nodes[$key])) {
            throw new RuntimeException(
                sprintf(
                    'Tree node not found: key=%d',
                    $key,
                ),
            );
        }

        $currentState =
            $state[$key] ?? 0;

        if ($currentState === 1) {
            throw new RuntimeException(
                sprintf(
                    'Cycle detected at user_key=%d',
                    $key,
                ),
            );
        }

        if ($currentState === 2) {
            return $nodes[$key][
                'subtree_upgrade_volume'
            ];
        }

        $state[$key] = 1;

        $legacy =
            $nodes[$key]['legacy'];

        $leftVolume =
            BigDecimal::of('0');

        $rightVolume =
            BigDecimal::of('0');

        if ($legacy['left_key'] > 0) {
            $leftVolume =
                $this->calculateNodeVolume(
                    $legacy['left_key'],
                    $nodes,
                    $state,
                );
        }

        if ($legacy['right_key'] > 0) {
            $rightVolume =
                $this->calculateNodeVolume(
                    $legacy['right_key'],
                    $nodes,
                    $state,
                );
        }

        $nodes[$key][
            'left_upgrade_volume'
        ] = $leftVolume;

        $nodes[$key][
            'right_upgrade_volume'
        ] = $rightVolume;

        $subtree =
            $nodes[$key]['own_upgrade_volume']
                ->plus($leftVolume)
                ->plus($rightVolume);

        $nodes[$key][
            'subtree_upgrade_volume'
        ] = $subtree;

        $state[$key] = 2;

        return $subtree;
    }

    private function persistTree(
        array $nodes,
    ): void {
        /*
         * First create every node without parent.
         * This guarantees referenced parent rows exist.
         */
        $rows = [];

        foreach ($nodes as $node) {
            $rows[] = [
                'user_id' => $node['target_user_id'],
            ];
        }

        foreach (
            array_chunk($rows, 1000) as $chunk
        ) {
            $this->target
                ->table('binary_tree_nodes')
                ->insert($chunk);
        }

        /*
         * Assign parent / position afterwards.
         */
        foreach ($nodes as $node) {
            if ($node['parent_key'] === 0) {
                continue;
            }

            $parent =
                $nodes[$node['parent_key']]
                ?? null;

            if ($parent === null) {
                throw new RuntimeException(
                    sprintf(
                        'Parent node not found: child_key=%d parent_key=%d',
                        $node['legacy']['key'],
                        $node['parent_key'],
                    ),
                );
            }

            $affected = $this->target
                ->table('binary_tree_nodes')
                ->where(
                    'user_id',
                    $node['target_user_id'],
                )
                ->update([
                    'parent_user_id' => $parent['target_user_id'],

                    'position' => $node['position'],

                    'updated_at' => CarbonImmutable::now(),
                ]);

            if ($affected !== 1) {
                throw new RuntimeException(
                    sprintf(
                        'Unexpected binary node update count: child_key=%d rows=%d',
                        $node['legacy']['key'],
                        $affected,
                    ),
                );
            }
        }

        /*
         * Persist calculated aggregates.
         */
        $volumes = [];

        foreach ($nodes as $node) {
            $volumes[] = [
                'user_id' => $node['target_user_id'],

                'left_volume_without_upgrade' => '0',

                'right_volume_without_upgrade' => '0',

                'left_volume_with_upgrade' => (string) $node[
                        'left_upgrade_volume'
                    ],

                'right_volume_with_upgrade' => (string) $node[
                        'right_upgrade_volume'
                    ],

                'consumed_volume_without_upgrade' => (string) $node['legacy'][
                        'consumed_volume_without_upgrade'
                    ],

                'updated_at' => CarbonImmutable::now(),
            ];
        }

        foreach (
            array_chunk($volumes, 1000) as $chunk
        ) {
            $this->target
                ->table('binary_tree_volumes')
                ->insert($chunk);
        }
    }

    private function ensureTargetEmpty(): void
    {
        $tables = [
            'user_rank_history',
            'binary_tree_volumes',
            'binary_tree_nodes',
            'users',
        ];

        foreach ($tables as $table) {
            if (
                $this->target
                    ->table($table)
                    ->exists()
            ) {
                throw new RuntimeException(
                    sprintf(
                        'Target table %s is not empty; refusing legacy import',
                        $table,
                    ),
                );
            }
        }
    }

    private function buildReport(
        array $users,
        array $nodes,
    ): array {
        $roots = 0;

        $totalOwnUpgradeVolume =
            BigDecimal::of('0');

        foreach ($nodes as $node) {
            if ($node['parent_key'] === 0) {
                $roots++;
            }

            $totalOwnUpgradeVolume =
                $totalOwnUpgradeVolume->plus(
                    $node['own_upgrade_volume'],
                );
        }

        return [
            'users' => count($users),

            'tree_nodes' => count($nodes),

            'roots' => $roots,

            'total_own_upgrade_volume' => (string) $totalOwnUpgradeVolume,
        ];
    }

    private function legacyRole(
        int $group,
    ): string {
        return match ($group) {
            1 => 'partner',
            3 => 'accountant',
            4 => 'manager',
            5 => 'storekeeper',
            6 => 'admin',

            default => throw new RuntimeException(
                sprintf(
                    'Unsupported legacy user group: %d',
                    $group,
                ),
            ),
        };
    }

    private function legacyPasswordHash(
        string $hash,
    ): string {
        return '$legacy$'.$hash;
    }

    private function legacyTimestamp(
        int $value,
    ): CarbonImmutable {
        if ($value <= 0) {
            return CarbonImmutable::now();
        }

        return CarbonImmutable::createFromTimestamp(
            $value,
        );
    }

    private function parseLegacyKey(
        string $raw,
    ): int {
        $raw = trim($raw);

        if (
            $raw === ''
            || $raw === '0'
        ) {
            return 0;
        }

        if (
            ! preg_match(
                '/^\+?(\d+)(?:\.(\d+))?$/',
                $raw,
                $matches,
            )
        ) {
            throw new RuntimeException(
                sprintf(
                    'Invalid legacy key: %s',
                    $raw,
                ),
            );
        }

        $fraction =
            $matches[2] ?? '';

        if (
            $fraction !== ''
            && trim($fraction, '0') !== ''
        ) {
            throw new RuntimeException(
                sprintf(
                    'Fractional legacy key: %s',
                    $raw,
                ),
            );
        }

        $value = (int) $matches[1];

        if ($value < 0) {
            throw new RuntimeException(
                sprintf(
                    'Negative legacy key: %s',
                    $raw,
                ),
            );
        }

        return $value;
    }

    private function parseLegacyInteger(
        string $raw,
    ): int {
        $raw = trim($raw);

        if (
            $raw === ''
            || $raw === '0'
        ) {
            return 0;
        }

        if (
            ! preg_match(
                '/^[+-]?\d+$/',
                $raw,
            )
        ) {
            throw new RuntimeException(
                sprintf(
                    'Invalid legacy integer: %s',
                    $raw,
                ),
            );
        }

        return (int) $raw;
    }

    private function decimal(
        string $value,
        string $context,
    ): BigDecimal {
        $value = trim($value);

        try {
            return BigDecimal::of(
                $value,
            );
        } catch (Throwable $e) {
            throw new RuntimeException(
                sprintf(
                    'Invalid decimal: %s value=%s',
                    $context,
                    $value,
                ),
                previous: $e,
            );
        }
    }

    private function log(
        string $message,
    ): void {
        ($this->logger)($message);
    }
}
