export type OfficeNotification = {
  id: string;
  title: string;
  fundsReceived?: { sender: string; amount: string };
  message: string;
  isRead: boolean;
  createdAt: string;
  actionUrl: string | null;
};

export type NotificationsPage = {
  items: OfficeNotification[];
  nextCursor: string | null;
  hasMore: boolean;
};

export type GetNotificationsParams = {
  cursor?: string | null;
  limit?: number;
};
