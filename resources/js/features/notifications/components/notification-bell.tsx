import { useEffect, useRef, useState } from 'react';

import { Bell, BellOff, CheckCheck } from 'lucide-react';

import { Popover, Spinner } from '@heroui/react';

import { router } from '@inertiajs/react';

import { useTranslation } from 'react-i18next';

import { defaultLocale, isLocale } from '@/i18n/config';

import { useNotifications } from '../hooks/use-notifications';

import type { OfficeNotification } from '../types';

export function NotificationBell() {
  const { t, i18n } = useTranslation();

  const locale = isLocale(i18n.resolvedLanguage)
    ? i18n.resolvedLanguage
    : defaultLocale;

  const [isOpen, setIsOpen] = useState(false);

  const {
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
  } = useNotifications();

  useEffect(() => {
    void loadUnreadCount();
  }, [loadUnreadCount]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);

    if (open) {
      void loadInitial();
    }
  };

  const handleNotificationClick = async (notification: OfficeNotification) => {
    if (!notification.isRead) {
      await markAsRead(notification.id);
    }

    if (notification.actionUrl) {
      setIsOpen(false);

      router.visit(notification.actionUrl);
    }
  };

  return (
    <Popover isOpen={isOpen} onOpenChange={handleOpenChange}>
      <Popover.Trigger>
        <button
          type="button"
          aria-label={t('office.notifications.open')}
          className={[
            'relative',
            'inline-flex size-10',
            'shrink-0',
            'items-center justify-center',
            'rounded-xl',

            'text-default-600',
            'transition-colors duration-150',

            'hover:bg-brand-action-soft',
            'hover:text-brand-action',

            'focus-visible:outline-none',
            'focus-visible:ring-2',
            'focus-visible:ring-brand-action',

            isOpen ? 'bg-brand-action-soft text-brand-action' : '',
          ].join(' ')}
        >
          <Bell size={20} strokeWidth={1.8} />

          {unreadCount > 0 && <UnreadBadge count={unreadCount} />}
        </button>
      </Popover.Trigger>

      <Popover.Content
        placement="bottom end"
        className="
          w-[calc(100vw-24px)]
          max-w-[400px]
          overflow-hidden
          rounded-2xl
          border
          border-default-200
          bg-background
          shadow-xl
          sm:w-[390px]
        "
      >
        <Popover.Dialog
          className="
            flex
            max-h-[min(560px,calc(100vh-120px))]
            flex-col
            p-0
            outline-none
          "
        >
          <div
            className="
              flex
              shrink-0
              items-center
              justify-between
              gap-4
              border-b
              border-default-200
              px-4
              py-4
            "
          >
            <div className="min-w-0">
              <Popover.Heading
                className="
                  text-base
                  font-semibold
                  text-foreground
                "
              >
                {t('office.notifications.title')}
              </Popover.Heading>

              {unreadCount > 0 && (
                <p
                  className="
                    mt-0.5
                    text-xs
                    text-default-500
                  "
                >
                  {t('office.notifications.unreadCount', {
                    count: unreadCount,
                  })}
                </p>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  void markAllAsRead();
                }}
                className="
                  inline-flex
                  shrink-0
                  items-center
                  gap-1.5
                  rounded-lg
                  px-2
                  py-1.5

                  text-xs
                  font-medium
                  text-brand-action

                  transition-colors

                  hover:bg-brand-action-soft

                  focus-visible:outline-none
                  focus-visible:ring-2
                  focus-visible:ring-brand-action
                "
              >
                <CheckCheck size={15} strokeWidth={1.8} />

                <span
                  className="
                    hidden
                    sm:inline
                  "
                >
                  {t('office.notifications.markAllRead')}
                </span>
              </button>
            )}
          </div>

          <div
            className="
              min-h-0
              flex-1
              overflow-y-auto
              overscroll-contain
            "
          >
            {isLoading ? (
              <NotificationLoading />
            ) : error && notifications.length === 0 ? (
              <NotificationError
                message={t('office.notifications.loadError')}
                retryLabel={t('office.notifications.retry')}
                onRetry={() => {
                  void loadInitial();
                }}
              />
            ) : notifications.length === 0 ? (
              <NotificationEmpty />
            ) : (
              <>
                {notifications.map((notification) => (
                  <NotificationItem
                    key={notification.id}
                    notification={notification}
                    locale={locale}
                    onClick={() => {
                      void handleNotificationClick(notification);
                    }}
                  />
                ))}

                <InfiniteScrollTrigger
                  enabled={isOpen && hasMore && !isLoadingMore}
                  onLoadMore={loadMore}
                />

                {isLoadingMore && (
                  <div
                    className="
                      flex
                      items-center
                      justify-center
                      py-5
                    "
                  >
                    <Spinner size="sm" />
                  </div>
                )}

                {!hasMore && (
                  <div
                    className="
                      px-4
                      py-4
                      text-center
                      text-xs
                      text-default-400
                    "
                  >
                    {t('office.notifications.end')}
                  </div>
                )}
              </>
            )}
          </div>
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}

function UnreadBadge({ count }: { count: number }) {
  return (
    <span
      className="
        absolute
        -right-1
        -top-1

        flex
        min-w-[18px]
        items-center
        justify-center

        rounded-full
        border-2
        border-background
        bg-danger

        px-1
        text-[9px]
        font-bold
        leading-[14px]
        text-white
      "
    >
      {count > 99 ? '99+' : count}
    </span>
  );
}

function NotificationItem({
  notification,
  locale,
  onClick,
}: {
  notification: OfficeNotification;

  locale: string;

  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={[
        'relative',

        'flex w-full',
        'gap-3',

        'border-b border-default-100',

        'px-4 py-3.5',

        'text-left',
        'transition-colors',

        notification.isRead
          ? 'bg-background hover:bg-default-50'
          : ['bg-brand-action-soft/55', 'hover:bg-brand-action-soft/80'].join(
              ' ',
            ),
      ].join(' ')}
    >
      <div
        className="
          flex
          w-2
          shrink-0
          justify-center
          pt-2
        "
      >
        {!notification.isRead && (
          <span
            className="
              size-2
              rounded-full
              bg-brand-action
            "
          />
        )}
      </div>

      <div
        className="
          min-w-0
          flex-1
        "
      >
        <div
          className={[
            'text-sm',
            'leading-5',
            'text-foreground',

            notification.isRead ? 'font-medium' : 'font-semibold',
          ].join(' ')}
        >
          {notification.title}
        </div>

        <p
          className="
            mt-1
            line-clamp-2
            text-sm
            leading-5
            text-default-500
          "
        >
          {notification.message}
        </p>

        <div
          className="
            mt-2
            text-xs
            text-default-400
          "
        >
          {formatNotificationDate(notification.createdAt, locale)}
        </div>
      </div>
    </button>
  );
}

function NotificationLoading() {
  return (
    <div>
      {Array.from({
        length: 5,
      }).map((_, index) => (
        <div
          key={index}
          className="
              flex
              animate-pulse
              gap-3
              border-b
              border-default-100
              px-4
              py-4
            "
        >
          <div
            className="
                mt-2
                size-2
                shrink-0
                rounded-full
                bg-default-200
              "
          />

          <div className="flex-1">
            <div
              className="
                  h-4
                  w-2/3
                  rounded
                  bg-default-200
                "
            />

            <div
              className="
                  mt-2
                  h-3
                  w-full
                  rounded
                  bg-default-100
                "
            />

            <div
              className="
                  mt-1.5
                  h-3
                  w-4/5
                  rounded
                  bg-default-100
                "
            />

            <div
              className="
                  mt-3
                  h-2.5
                  w-20
                  rounded
                  bg-default-100
                "
            />
          </div>
        </div>
      ))}
    </div>
  );
}

function NotificationEmpty() {
  const { t } = useTranslation();

  return (
    <div
      className="
        flex
        min-h-[280px]
        flex-col
        items-center
        justify-center
        px-8
        text-center
      "
    >
      <div
        className="
          flex
          size-12
          items-center
          justify-center
          rounded-full
          bg-default-100
          text-default-400
        "
      >
        <BellOff size={22} strokeWidth={1.7} />
      </div>

      <div
        className="
          mt-4
          text-sm
          font-semibold
          text-foreground
        "
      >
        {t('office.notifications.emptyTitle')}
      </div>

      <p
        className="
          mt-1
          max-w-[240px]
          text-sm
          leading-5
          text-default-500
        "
      >
        {t('office.notifications.emptyDescription')}
      </p>
    </div>
  );
}

function NotificationError({
  message,
  retryLabel,
  onRetry,
}: {
  message: string;

  retryLabel: string;

  onRetry: () => void;
}) {
  return (
    <div
      className="
        flex
        min-h-[260px]
        flex-col
        items-center
        justify-center
        px-8
        text-center
      "
    >
      <div
        className="
          text-sm
          text-danger
        "
      >
        {message}
      </div>

      <button
        type="button"
        onClick={onRetry}
        className="
          mt-3
          rounded-lg
          px-3
          py-2
          text-sm
          font-medium
          text-brand-action
          hover:bg-brand-action-soft
        "
      >
        {retryLabel}
      </button>
    </div>
  );
}

function InfiniteScrollTrigger({
  enabled,
  onLoadMore,
}: {
  enabled: boolean;

  onLoadMore: () => void | Promise<void>;
}) {
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!enabled || !ref.current) {
      return;
    }

    const element = ref.current;

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0]?.isIntersecting) {
          return;
        }

        void onLoadMore();
      },
      {
        rootMargin: '150px 0px',
      },
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [enabled, onLoadMore]);

  return <div ref={ref} className="h-px" aria-hidden="true" />;
}

function formatNotificationDate(value: string, locale: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return '';
  }

  const intlLocales: Record<string, string> = {
    ru: 'ru-RU',
    uz: 'uz-UZ',
    kk: 'kk-KZ',
  };

  return new Intl.DateTimeFormat(intlLocales[locale] ?? 'ru-RU', {
    day: '2-digit',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
}
