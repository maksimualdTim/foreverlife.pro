import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { inputClass, productName } from './components';
import type { Composition, Product } from './types';

type Props = { value: Composition; onChange: (value: Composition) => void };
export function ProductPicker({ value, onChange }: Props) {
  const { t, i18n } = useTranslation();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [last, setLast] = useState(1);
  const [results, setResults] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(false);
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ q: query, page: String(page) });
      void fetch(`/office/admin/packages/products?${params}`, {
        headers: { Accept: 'application/json' },
        credentials: 'same-origin',
        signal: controller.signal,
      })
        .then((response) => {
          if (!response.ok) throw new Error();
          return response.json() as Promise<{
            data: Product[];
            last_page: number;
          }>;
        })
        .then((result) => {
          setResults(result.data);
          setLast(result.last_page);
        })
        .catch(() => {
          if (!controller.signal.aborted) setError(true);
        })
        .finally(() => {
          if (!controller.signal.aborted) setLoading(false);
        });
    }, 200);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query, page]);
  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {value.map((line, index) => (
          <div
            key={line.product_id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-default-200 p-3"
          >
            {line.product.gallery[0]?.src ? (
              <img
                src={line.product.gallery[0].src}
                alt=""
                className="size-12 rounded-lg bg-white object-contain"
              />
            ) : (
              <span className="flex size-12 items-center justify-center rounded-lg bg-default-100 text-xs">
                {line.product.sku}
              </span>
            )}
            <div className="min-w-[120px] flex-1">
              <p className="text-sm font-medium">
                {productName(line.product, i18n.language)}
              </p>
              <p className="text-xs text-default-500">{line.product.sku}</p>
            </div>
            <label className="w-24 text-xs text-default-500">
              {t('commerce.quantity')}
              <input
                type="number"
                min="1"
                max="10000"
                required
                className={inputClass}
                value={line.quantity}
                onChange={(event) =>
                  onChange(
                    value.map((item, i) =>
                      i === index
                        ? { ...item, quantity: Number(event.target.value) }
                        : item,
                    ),
                  )
                }
              />
            </label>
            <button
              type="button"
              className="text-xs text-danger"
              onClick={() => onChange(value.filter((_, i) => i !== index))}
            >
              {t('commerce.remove')}
            </button>
          </div>
        ))}
      </div>
      <label className="block text-sm">
        {t('commerce.searchProducts')}
        <input
          className={inputClass}
          type="search"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setPage(1);
          }}
          maxLength={100}
        />
      </label>
      {loading ? (
        <p role="status" className="animate-pulse text-sm text-default-500">
          {t('commerce.projectionPending')}
        </p>
      ) : error ? (
        <p role="alert" className="text-sm text-danger">
          {t('commerce.unavailable')}
        </p>
      ) : (
        <div className="max-h-64 overflow-auto rounded-xl border border-default-200">
          {results.map((product) => {
            const selected = value.some(
              (line) => line.product_id === String(product.id),
            );
            return (
              <button
                key={product.id}
                type="button"
                disabled={selected}
                onClick={() =>
                  onChange([
                    ...value,
                    { product_id: String(product.id), quantity: 1, product },
                  ])
                }
                className="flex w-full items-center gap-3 border-b border-default-100 px-3 py-2 text-left hover:bg-default-50 disabled:opacity-40"
              >
                {product.gallery[0]?.src && (
                  <img
                    src={product.gallery[0].src}
                    alt=""
                    className="size-10 bg-white object-contain"
                  />
                )}
                <span className="min-w-0 flex-1">
                  <span className="block text-sm">
                    {productName(product, i18n.language)}
                  </span>
                  <span className="text-xs text-default-500">
                    {product.sku}
                  </span>
                </span>
                <span aria-hidden="true">{selected ? '✓' : '+'}</span>
              </button>
            );
          })}
          {!results.length && (
            <p className="p-4 text-sm text-default-500">{t('shop.empty')}</p>
          )}
        </div>
      )}
      {last > 1 && (
        <div className="flex justify-between text-sm">
          <button
            type="button"
            disabled={page <= 1 || loading}
            onClick={() => setPage(page - 1)}
          >
            {t('shop.previous')}
          </button>
          <span>
            {page} / {last}
          </span>
          <button
            type="button"
            disabled={page >= last || loading}
            onClick={() => setPage(page + 1)}
          >
            {t('shop.next')}
          </button>
        </div>
      )}
    </div>
  );
}
