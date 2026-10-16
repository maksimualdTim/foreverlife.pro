import { router } from '@inertiajs/react';
import type { ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OfficeShell } from '@/features/office/components/office-shell';
import {
  Heading,
  panelClass,
  buttonClass,
  money,
  date,
} from '@/features/commerce/components';
import type { Order } from '@/features/commerce/types';
export default function OrderDetails({
  order,
  isAdmin = false,
}: {
  order: Order;
  isAdmin?: boolean;
}) {
  const { t } = useTranslation();
  return (
    <>
      <Heading title={`${t('commerce.order')} ${order.public_id}`} />
      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_330px]">
        <div className="grid gap-5">
          <section className={panelClass}>
            <div className="flex flex-wrap justify-between gap-3">
              <h2 className="font-semibold">{t(`commerce.${order.type}`)}</h2>
              <span className="text-sm text-brand-action">
                {t(`commerce.${order.status}`)}
              </span>
            </div>
            <p className="mt-3 text-xs text-default-500">
              {date(order.created_at)} (Tashkent)
            </p>
            {isAdmin && (
              <p className="mt-3 text-sm">
                {order.user_snapshot.first_name} {order.user_snapshot.last_name}{' '}
                · {order.user_snapshot.phone}
              </p>
            )}
            <div className="mt-6 divide-y divide-default-100">
              {order.items?.map((item) => (
                <article key={item.id} className="py-5">
                  <div className="flex items-start gap-4">
                    {item.image && (
                      <img
                        src={item.image}
                        alt=""
                        className="size-20 rounded-xl bg-white object-contain"
                      />
                    )}
                    <div className="flex-1">
                      <p className="text-xs text-default-500">
                        {t(`commerce.${item.type}`)}
                      </p>
                      <h3 className="mt-1 font-semibold">{item.name}</h3>
                      <p className="mt-2 text-sm">
                        {item.quantity} × {money(item.original_price)}{' '}
                        {order.currency} · {item.pv} PV / 1
                      </p>
                    </div>
                    <strong className="text-sm">
                      {money(item.line_total)} {t('commerce.units')}
                    </strong>
                  </div>
                  {item.type !== 'product_purchase' && (
                    <div className="mt-5 rounded-xl bg-default-50 p-4 text-sm">
                      <p>
                        {t('commerce.program')} {String(item.snapshot.program)}{' '}
                        · {String(item.snapshot.granted_pv)} PV
                      </p>
                      {item.snapshot.bonus_eligible === true ? (
                        <>
                          <p className="mt-2">
                            {t('commerce.duration')}:{' '}
                            {String(item.snapshot.activity_periods)}{' '}
                            {t('commerce.periods')}
                          </p>
                          <p className="mt-2">
                            {t('commerce.expiration')}:{' '}
                            {date(String(item.snapshot.expires_at))}
                          </p>
                        </>
                      ) : (
                        <p className="mt-2">{t('commerce.giftRule')}</p>
                      )}
                      {Boolean(item.snapshot.source) && (
                        <p className="mt-2">
                          {t('commerce.sourcePackage')}:{' '}
                          {String(
                            (item.snapshot.source as Record<string, unknown>)
                              .name,
                          )}{' '}
                          /{' '}
                          {String(
                            (item.snapshot.source as Record<string, unknown>)
                              .variant,
                          )}
                        </p>
                      )}
                      {Boolean(item.snapshot.original_start) && (
                        <p className="mt-2">
                          {t('commerce.originalStart')}:{' '}
                          {date(String(item.snapshot.original_start))}
                        </p>
                      )}
                      <ul className="mt-4 space-y-2">
                        {item.contents.map((content, index) => (
                          <li className="flex items-center gap-3" key={index}>
                            {content.image && (
                              <img
                                src={content.image}
                                alt=""
                                className="size-10 bg-white object-contain"
                              />
                            )}
                            <span>
                              {content.name} × {content.quantity}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </article>
              ))}
            </div>
          </section>
          <section className={panelClass}>
            <h2 className="font-semibold">
              {t(`commerce.${order.delivery_method}`)}
            </h2>
            <p className="mt-3 text-sm">
              {Object.values(order.delivery_snapshot)
                .filter(Boolean)
                .join(', ')}
            </p>
            {order.delivered_at && (
              <p className="mt-3 text-xs text-default-500">
                {date(order.delivered_at)}
              </p>
            )}
          </section>
        </div>
        <aside className={panelClass}>
          <h2 className="text-sm text-default-500">{t('commerce.total')}</h2>
          <p className="mt-4 text-3xl font-semibold">
            {money(order.total)} {t('commerce.units')}
          </p>
          <p className="mt-3 text-sm">
            {t(`commerce.${order.wallet}`)} · {order.pv} PV
          </p>
          <dl className="mt-5 space-y-4 text-sm">
            <div>
              <dt className="text-default-500">
                {t('commerce.originalAmount')}
              </dt>
              <dd>
                {money(order.original_total)} {order.currency}
              </dd>
            </div>
            <div>
              <dt className="text-default-500">{t('commerce.rate')}</dt>
              <dd>
                {order.exchange_rate} {order.currency}
              </dd>
            </div>
            <div>
              <dt className="text-default-500">Tashkent</dt>
              <dd>{date(order.converted_at)}</dd>
            </div>
          </dl>
          {isAdmin && order.status === 'processing' && (
            <button
              className={`${buttonClass} mt-6 w-full`}
              onClick={() =>
                router.patch(`/office/admin/orders/${order.public_id}`, {
                  status: 'delivered',
                })
              }
            >
              {t('commerce.markDelivered')}
            </button>
          )}
        </aside>
      </div>
    </>
  );
}
OrderDetails.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
