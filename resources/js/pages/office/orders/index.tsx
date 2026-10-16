import { Link, router } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OfficeShell } from '@/features/office/components/office-shell';
import {
  Heading,
  Pager,
  panelClass,
  inputClass,
  buttonClass,
  money,
  date,
} from '@/features/commerce/components';
import type { Order, Page } from '@/features/commerce/types';
export default function Orders({
  orders,
  isAdmin = false,
  filters = {},
}: {
  orders: Page<Order>;
  isAdmin?: boolean;
  filters?: Record<string, string>;
}) {
  const { t } = useTranslation();
  const [search, setSearch] = useState(filters.q ?? '');
  const path = isAdmin ? '/office/admin/orders' : '/office/orders';
  return (
    <>
      <Heading title={t('commerce.orders')} />
      {isAdmin && (
        <form
          className={`${panelClass} mb-5 flex flex-wrap items-end gap-3`}
          onSubmit={(event) => {
            event.preventDefault();
            router.get(path, { ...filters, q: search });
          }}
        >
          <label className="min-w-48 flex-1 text-sm">
            {t('commerce.search')}
            <input
              className={inputClass}
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>
          {(['status', 'type', 'wallet'] as const).map((field) => (
            <label key={field} className="text-sm">
              {t(
                field === 'status'
                  ? 'office.status.title'
                  : field === 'type'
                    ? 'commerce.order'
                    : 'commerce.payment',
              )}
              <select
                className={inputClass}
                value={filters[field] ?? ''}
                onChange={(event) =>
                  router.get(path, { ...filters, [field]: event.target.value })
                }
              >
                <option value="">—</option>
                {(field === 'status'
                  ? ['processing', 'delivered']
                  : field === 'wallet'
                    ? ['regular_balance', 'gift_balance']
                    : [
                        'product_purchase',
                        'package_purchase',
                        'package_upgrade',
                        'mixed_purchase',
                      ]
                ).map((option) => (
                  <option key={option} value={option}>
                    {t(`commerce.${option}`)}
                  </option>
                ))}
              </select>
            </label>
          ))}
          <button className={buttonClass}>{t('commerce.search')}</button>
        </form>
      )}
      <div className="grid gap-4">
        {orders.data.map((order) => (
          <Link
            key={order.id}
            href={`${path}/${order.public_id}`}
            className={panelClass}
          >
            <div className="flex flex-wrap justify-between gap-4">
              <div>
                <p className="font-semibold">{t(`commerce.${order.type}`)}</p>
                <p className="mt-2 break-all text-xs text-default-500">
                  {order.public_id} · {date(order.created_at)}
                </p>
                {isAdmin && (
                  <p className="mt-2 text-sm">
                    {order.user_snapshot.first_name}{' '}
                    {order.user_snapshot.last_name} ·{' '}
                    {order.user_snapshot.phone}
                  </p>
                )}
              </div>
              <span className="h-fit rounded-full bg-brand-action-soft px-3 py-1 text-xs text-brand-action">
                {t(`commerce.${order.status}`)}
              </span>
            </div>
            <div className="mt-5 flex flex-wrap justify-between gap-3 text-sm">
              <span>
                {order.product_count} · {t('commerce.items')} · {order.pv} PV ·{' '}
                {t(`commerce.${order.wallet}`)}
              </span>
              <strong>
                {money(order.total)} {t('commerce.units')}
              </strong>
            </div>
          </Link>
        ))}
        {!orders.data.length && (
          <p className={panelClass}>{t('commerce.itemsEmpty')}</p>
        )}
      </div>
      <Pager links={orders.links} />
    </>
  );
}
Orders.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
