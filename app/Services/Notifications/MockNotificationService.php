<?php

declare(strict_types=1);

namespace App\Services\Notifications;

use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\Cache;
use Symfony\Component\HttpKernel\Exception\NotFoundHttpException;

class MockNotificationService
{
    private const TOTAL = 35;

    private const INITIALLY_UNREAD = 7;

    private const TEMPLATES = [
        [
            'title' => 'Начислен бонус',
            'message' => 'Вам начислен бонус Forever Plus за текущий расчётный период.',
            'actionUrl' => '/office/forever-plus/bonuses',
        ],
        [
            'title' => 'Новый партнёр',
            'message' => 'В вашей структуре появился новый партнёр.',
            'actionUrl' => '/office/tree',
        ],
        [
            'title' => 'Заявка обработана',
            'message' => 'Ваша заявка на вывод средств была успешно обработана.',
            'actionUrl' => '/office/withdrawals',
        ],
        [
            'title' => 'Изменение статуса',
            'message' => 'Ваш текущий статус в программе Forever Life был обновлён.',
            'actionUrl' => '/office/status',
        ],
        [
            'title' => 'Новый заказ',
            'message' => 'Информация о вашем заказе была обновлена.',
            'actionUrl' => '/office/orders',
        ],
    ];

    public function getPage(
        int $userId,
        ?int $cursor,
        int $limit,
    ): array {
        $offset = max(
            0,
            $cursor ?? 0,
        );

        $all = $this->notifications(
            $userId,
        );

        $items = array_slice(
            $all,
            $offset,
            $limit,
        );

        $nextOffset =
            $offset + count($items);

        $hasMore =
            $nextOffset < count($all);

        return [
            'items' => $items,

            'nextCursor' => $hasMore
                    ? (string) $nextOffset
                    : null,

            'hasMore' => $hasMore,
        ];
    }

    public function getUnreadCount(
        int $userId,
    ): int {
        return count(
            array_filter(
                $this->notifications(
                    $userId,
                ),
                static fn (
                    array $notification,
                ): bool => ! $notification['isRead'],
            ),
        );
    }

    public function markAsRead(
        int $userId,
        string $notificationId,
    ): void {
        $id = filter_var(
            $notificationId,
            FILTER_VALIDATE_INT,
        );

        if (
            $id === false
            || $id < 1
            || $id > self::TOTAL
        ) {
            throw new NotFoundHttpException;
        }

        /*
         * IDs > 7 already start as read.
         */
        if (
            $id
            > self::INITIALLY_UNREAD
        ) {
            return;
        }

        $readIds =
            $this->readIds(
                $userId,
            );

        $readIds[] =
            (string) $id;

        $readIds = array_values(
            array_unique(
                $readIds,
            ),
        );

        Cache::store('redis')->forever(
            $this->cacheKey(
                $userId,
            ),
            $readIds,
        );
    }

    public function markAllAsRead(
        int $userId,
    ): void {
        $ids = [];

        for (
            $id = 1;
            $id
                <= self::INITIALLY_UNREAD;
            $id++
        ) {
            $ids[] =
                (string) $id;
        }

        Cache::store('redis')->forever(
            $this->cacheKey(
                $userId,
            ),
            $ids,
        );
    }

    private function notifications(
        int $userId,
    ): array {
        $now =
            CarbonImmutable::now();

        $readIds =
            array_flip(
                $this->readIds(
                    $userId,
                ),
            );

        $templatesCount =
            count(
                self::TEMPLATES,
            );

        $notifications = [];

        for (
            $index = 0;
            $index < self::TOTAL;
            $index++
        ) {
            $id =
                (string) ($index + 1);

            $template =
                self::TEMPLATES[
                    $index
                    % $templatesCount
                ];

            $initiallyRead =
                $index
                >= self::INITIALLY_UNREAD;

            $notifications[] = [
                'id' => $id,

                'title' => $template['title'],

                'message' => $template['message'],

                'isRead' => $initiallyRead
                    || isset(
                        $readIds[$id],
                    ),

                'createdAt' => $now
                    ->subMinutes(
                        $index * 37,
                    )
                    ->toISOString(),

                'actionUrl' => $template['actionUrl'],
            ];
        }

        return $notifications;
    }

    private function readIds(
        int $userId,
    ): array {
        $value =
            Cache::store('redis')->get(
                $this->cacheKey(
                    $userId,
                ),
                [],
            );

        return is_array($value)
            ? $value
            : [];
    }

    private function cacheKey(
        int $userId,
    ): string {
        return sprintf(
            'mock:notifications:%d:read',
            $userId,
        );
    }
}
