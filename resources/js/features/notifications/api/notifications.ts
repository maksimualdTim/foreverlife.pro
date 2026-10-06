import type {
  GetNotificationsParams,
  NotificationsPage,
  OfficeNotification,
} from '../types';

type ApiNotification = {
  id: string;

  type: string;

  title: string;
  message: string;

  data: {
    url?: string;

    [key: string]: unknown;
  } | null;

  isRead: boolean;

  readAt: string | null;

  createdAt: string;
};

type ApiNotificationsResponse = {
  data: ApiNotification[];

  meta: {
    nextCursor: number | string | null;

    hasMore: boolean;
  };
};

type UnreadCountResponse = {
  count: number;
};

function getXsrfToken(): string {
  const cookie = document.cookie
    .split('; ')
    .find((value) => value.startsWith('XSRF-TOKEN='));
  return cookie ? decodeURIComponent(cookie.slice('XSRF-TOKEN='.length)) : '';
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);

  headers.set('Accept', 'application/json');

  headers.set('X-Requested-With', 'XMLHttpRequest');

  if (init?.method && init.method !== 'GET' && init.method !== 'HEAD') {
    headers.set('X-XSRF-TOKEN', getXsrfToken());

    headers.set('Content-Type', 'application/json');
  }

  const response = await fetch(url, {
    ...init,

    headers,

    credentials: 'same-origin',
  });

  if (!response.ok) {
    throw new Error(`Request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function getNotifications({
  cursor,
  limit = 10,
}: GetNotificationsParams = {}): Promise<NotificationsPage> {
  const params = new URLSearchParams();

  if (cursor) {
    params.set('cursor', cursor);
  }

  params.set('limit', String(limit));

  /*
   * Это реальная структура Laravel response.
   */
  const response = await request<ApiNotificationsResponse>(
    `/office/notifications?${params.toString()}`,
  );

  /*
   * Здесь уже преобразуем Laravel response
   * в формат, который ожидает useNotifications().
   */
  return {
    items: Array.isArray(response.data)
      ? response.data.map(mapNotification)
      : [],

    nextCursor:
      response.meta?.nextCursor != null
        ? String(response.meta.nextCursor)
        : null,

    hasMore: response.meta?.hasMore === true,
  };
}

export async function getUnreadNotificationsCount(): Promise<number> {
  const response = await request<UnreadCountResponse>(
    '/office/notifications/unread-count',
  );

  return Number.isFinite(response.count) ? response.count : 0;
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<void> {
  await request<{
    ok: boolean;
  }>(`/office/notifications/${encodeURIComponent(notificationId)}/read`, {
    method: 'PATCH',
  });
}

export async function markAllNotificationsAsRead(): Promise<void> {
  await request<{
    ok: boolean;
  }>('/office/notifications/read-all', {
    method: 'POST',
  });
}

function mapNotification(notification: ApiNotification): OfficeNotification {
  return {
    id: String(notification.id),

    title: notification.title,
    fundsReceived:
      notification.type === 'funds_received' &&
      notification.data &&
      typeof notification.data.amount === 'string' &&
      typeof notification.data.sender === 'object' &&
      notification.data.sender !== null &&
      'name' in notification.data.sender &&
      typeof notification.data.sender.name === 'string'
        ? {
            sender: notification.data.sender.name,
            amount: notification.data.amount,
          }
        : undefined,

    message: notification.message,

    isRead: notification.isRead,

    createdAt: notification.createdAt,

    /*
     * В Notification.data backend хранит:
     *
     * {
     *   "url": "/office/balance"
     * }
     */
    actionUrl: getActionUrl(notification.data),
  };
}

function getActionUrl(data: ApiNotification['data']): string | null {
  if (!data) {
    return null;
  }

  const url = data.url;

  if (typeof url !== 'string' || url.trim() === '') {
    return null;
  }

  return url;
}
