import type { GetNotificationsParams, NotificationsPage } from '../types';

type UnreadCountResponse = {
  count: number;
};

function getCsrfToken(): string {
  return (
    document.querySelector<HTMLMetaElement>('meta[name="csrf-token"]')
      ?.content ?? ''
  );
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const headers = new Headers(init?.headers);

  headers.set('Accept', 'application/json');

  if (init?.method && init.method !== 'GET' && init.method !== 'HEAD') {
    headers.set('X-CSRF-TOKEN', getCsrfToken());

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

  return response.json();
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

  return request<NotificationsPage>(
    `/office/notifications?${params.toString()}`,
  );
}

export async function getUnreadNotificationsCount(): Promise<number> {
  const response = await request<UnreadCountResponse>(
    '/office/notifications/unread-count',
  );

  return response.count;
}

export async function markNotificationAsRead(
  notificationId: string,
): Promise<void> {
  await request<{ ok: true }>(
    `/office/notifications/${encodeURIComponent(notificationId)}/read`,
    {
      method: 'PATCH',
    },
  );
}

export async function markAllNotificationsAsRead(): Promise<void> {
  await request<{ ok: true }>('/office/notifications/read-all', {
    method: 'POST',
  });
}
