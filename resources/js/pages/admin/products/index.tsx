import { Head, Link, router } from '@inertiajs/react';
import { useTranslation } from 'react-i18next';
import type { ReactNode } from 'react';
import { OfficeShell } from '@/features/office/components/office-shell';
import type { RegionValues } from './types';

type Props = {
  products: {
    data: {
      id: number;
      name: string;
      category: string;
      image: string;
      regions: Record<'uz' | 'kk', RegionValues>;
      edit_url: string;
      public_url: string;
    }[];
    links: { url: string | null; label: string; active: boolean }[];
    current_page: number;
    last_page: number;
    prev_page_url: string | null;
    next_page_url: string | null;
  };
  createUrl: string;
};

export default function ProductsPage({ products, createUrl }: Props) {
  const { t } = useTranslation();
  return (
    <>
      <Head title={t('shop.products')} />
      <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">
            {t('shop.products')}
          </h1>
          <p className="mt-2 text-sm text-default-500">
            {t('shop.description')}
          </p>
        </div>
        <Link
          href={createUrl}
          className="rounded-xl bg-brand-action px-5 py-3 text-sm font-semibold text-white"
        >
          {t('shop.create')}
        </Link>
      </header>
      <div className="overflow-x-auto rounded-2xl border border-default-200 bg-content1">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-default-200 bg-default-50 text-default-500">
            <tr>
              <th scope="col" className="p-4">
                {t('shop.product')}
              </th>
              <th scope="col" className="p-4">
                Uzbekiston · {t('commerce.units')}
              </th>
              <th scope="col" className="p-4">
                Qazaqstan · {t('commerce.units')}
              </th>
              <th scope="col" className="p-4">
                {t('shop.actions')}
              </th>
            </tr>
          </thead>
          <tbody>
            {products.data.map((product) => (
              <tr
                key={product.id}
                className="cursor-pointer border-b border-default-100 transition-colors hover:bg-default-50 focus-within:bg-default-50 last:border-0"
                onClick={(event) => {
                  if (!(event.target as HTMLElement).closest('a,button,input'))
                    router.visit(product.edit_url);
                }}
              >
                <td className="p-4">
                  <div className="flex min-w-48 items-center gap-3">
                    <img
                      src={product.image}
                      alt=""
                      className="h-16 w-12 rounded-lg object-cover"
                    />
                    <div>
                      <Link
                        href={product.edit_url}
                        className="font-semibold text-foreground hover:underline"
                      >
                        {product.name}
                      </Link>
                      <p className="mt-1 text-xs text-default-500">
                        {product.category}
                      </p>
                    </div>
                  </div>
                </td>
                {(['uz', 'kk'] as const).map((region) => (
                  <td
                    key={region}
                    className="whitespace-nowrap p-4 tabular-nums"
                  >
                    <p className="font-medium">
                      {product.regions[region]?.price ?? '0.00'}
                    </p>
                    <p className="mt-1 text-xs text-default-500">
                      {product.regions[region]?.pv ?? 0} PV · {t('shop.stock')}:{' '}
                      {product.regions[region]?.stock ?? 0}
                    </p>
                  </td>
                ))}
                <td className="p-4">
                  <div className="flex gap-4">
                    <Link
                      href={product.edit_url}
                      className="text-brand-action hover:underline"
                    >
                      {t('shop.edit')}
                    </Link>
                    <a
                      href={product.public_url}
                      className="text-default-500 hover:underline"
                    >
                      {t('shop.view')}
                    </a>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.data.length === 0 && (
          <p className="p-10 text-center text-default-500">{t('shop.empty')}</p>
        )}
      </div>
      {products.last_page > 1 && (
        <nav
          aria-label={t('shop.pagination')}
          className="mt-5 flex items-center justify-center gap-5 text-sm"
        >
          {products.prev_page_url && (
            <Link href={products.prev_page_url} className="text-brand-action">
              {t('shop.previous')}
            </Link>
          )}
          <span>
            {products.current_page} / {products.last_page}
          </span>
          {products.next_page_url && (
            <Link href={products.next_page_url} className="text-brand-action">
              {t('shop.next')}
            </Link>
          )}
        </nav>
      )}
    </>
  );
}
ProductsPage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
