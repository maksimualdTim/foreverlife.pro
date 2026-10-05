import { useCallback, useState } from 'react';

import {
  getNotifications,
  getUnreadNotificationsCount,
  markAllNotificationsAsRead,
  markNotificationAsRead,
} from '../api/notifications';

import type { OfficeNotification } from '../types';

const PAGE_SIZE = 10;

export function useNotifications() {
  const [notifications, setNotifications] = useState<OfficeNotification[]>([]);

  const [unreadCount, setUnreadCount] = useState(0);

  const [nextCursor, setNextCursor] = useState<string | null>(null);

  const [hasMore, setHasMore] = useState(false);

  const [isLoading, setIsLoading] = useState(false);

  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const loadUnreadCount = useCallback(async () => {
    try {
      const count = await getUnreadNotificationsCount();

      setUnreadCount(count);
    } catch {
      // Badge failure shouldn't break the topbar.
    }
  }, []);

  const loadInitial = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const page = await getNotifications({
        limit: PAGE_SIZE,
      });

      setNotifications(page.items);

      setNextCursor(page.nextCursor);

      setHasMore(page.hasMore);
    } catch {
      setError('LOAD_FAILED');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadMore = useCallback(async () => {
    if (!hasMore || !nextCursor || isLoadingMore) {
      return;
    }

    setIsLoadingMore(true);

    try {
      const page = await getNotifications({
        cursor: nextCursor,

        limit: PAGE_SIZE,
      });

      setNotifications((current) => [...current, ...page.items]);

      setNextCursor(page.nextCursor);

      setHasMore(page.hasMore);
    } catch {
      setError('LOAD_FAILED');
    } finally {
      setIsLoadingMore(false);
    }
  }, [hasMore, nextCursor, isLoadingMore]);

  const markAsRead = useCallback(
    async (notificationId: string) => {
      const notification = notifications.find(
        (item) => item.id === notificationId,
      );

      if (!notification || notification.isRead) {
        return;
      }

      await markNotificationAsRead(notificationId);

      setNotifications((current) =>
        current.map((item) =>
          item.id === notificationId
            ? {
                ...item,
                isRead: true,
              }
            : item,
        ),
      );

      setUnreadCount((current) => Math.max(0, current - 1));
    },
    [notifications],
  );

  const markAllAsRead = useCallback(async () => {
    if (unreadCount === 0) {
      return;
    }

    await markAllNotificationsAsRead();

    setNotifications((current) =>
      current.map((item) => ({
        ...item,
        isRead: true,
      })),
    );

    setUnreadCount(0);
  }, [unreadCount]);

  return {
    notifications,
    unreadCount,

    isLoading,
    isLoadingMore,

    hasMore,
    error,

    loadUnreadCount,
    loadInitial,
    loadMore,

    markAsRead,
    markAllAsRead,
  };
}
