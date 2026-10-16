import { Link, useForm } from '@inertiajs/react';
import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from 'react';
import { useTranslation } from 'react-i18next';
import { OfficeShell } from '@/features/office/components/office-shell';
import {
  Heading,
  Errors,
  buttonClass,
  inputClass,
  panelClass,
} from '@/features/commerce/components';
import { ProductPicker } from '@/features/commerce/product-picker';
import type { Composition, Package } from '@/features/commerce/types';

type VariantForm = {
  id: number | null;
  name: string;
  description: string;
  is_active: boolean;
  image: File | null;
  remove_image: boolean;
  image_url: string | null;
  products: Composition;
};
const emptyVariant = (): VariantForm => ({
  id: null,
  name: '',
  description: '',
  is_active: true,
  image: null,
  remove_image: false,
  image_url: null,
  products: [],
});
const packageData = (pkg: Package | null) => ({
  slug: pkg?.slug ?? '',
  name: pkg?.name ?? '',
  description: pkg?.description ?? '',
  program: pkg?.program ?? 'B',
  prices: pkg?.prices ?? { UZ: '', KZ: '' },
  pv: pkg?.pv ?? '250',
  activity_periods: pkg?.activity_periods ?? 8,
  is_active: pkg?.is_active ?? true,
  image: null as File | null,
  remove_image: false,
  variants: pkg?.variants.map((variant): VariantForm => ({
    id: variant.id,
    name: variant.name,
    description: variant.description ?? '',
    is_active: variant.is_active,
    image: null,
    remove_image: false,
    image_url: variant.image_url,
    products: variant.products.map((product) => ({
      product_id: String(product.id),
      quantity: product.pivot?.quantity ?? 1,
      product,
    })),
  })) ?? [emptyVariant()],
});
export default function PackageForm({
  package: pkg,
}: {
  package: Package | null;
}) {
  const { t } = useTranslation();
  const form = useForm(packageData(pkg));
  const [expanded, setExpanded] = useState(0);
  const variant = form.data.variants[expanded];
  const updateVariant = (values: Partial<VariantForm>) =>
    form.setData(
      'variants',
      form.data.variants.map((item, index) =>
        index === expanded ? { ...item, ...values } : item,
      ),
    );
  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.transform((data) => ({
      ...data,
      ...(pkg ? { _method: 'put' } : {}),
      variants: data.variants.map(({ image_url, products, ...values }) => ({
        ...values,
        products: products.map(({ product_id, quantity }) => ({
          product_id,
          quantity,
        })),
      })),
    }));
    form.post(
      pkg ? `/office/admin/packages/${pkg.id}` : '/office/admin/packages',
      {
        forceFormData: true,
        preserveScroll: true,
        onSuccess: (page) => {
          const saved = packageData(page.props.package as Package);
          form.setData(saved);
          form.setDefaults(saved);
        },
      },
    );
  };
  return (
    <>
      <Heading title={t('commerce.managePackages')} />
      <form onSubmit={submit} className="mx-auto grid max-w-6xl gap-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/office/admin/packages"
            className="text-sm text-brand-purple"
          >
            ← {t('commerce.packages')}
          </Link>
          <button
            type="submit"
            className={buttonClass}
            disabled={form.processing}
          >
            {t('commerce.save')}
          </button>
        </div>
        <Errors errors={form.errors} />
        <section className={panelClass}>
          <h2 className="mb-5 text-lg font-semibold">
            01 · {t('commerce.description')}
          </h2>
          <div className="grid items-start gap-6 lg:grid-cols-[220px_minmax(0,1fr)]">
            <ImageField
              previous={
                form.data.remove_image ? null : (pkg?.image_url ?? null)
              }
              file={form.data.image}
              onChange={(image) =>
                form.setData({ ...form.data, image, remove_image: false })
              }
              onRemove={() =>
                form.setData({ ...form.data, image: null, remove_image: true })
              }
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="text-sm">
                {t('commerce.name')}
                <input
                  className={inputClass}
                  required
                  maxLength={150}
                  value={form.data.name}
                  onChange={(event) => form.setData('name', event.target.value)}
                />
              </label>
              <label className="text-sm">
                {t('shop.slug')}
                <input
                  className={inputClass}
                  required
                  pattern="[a-z0-9]+(-[a-z0-9]+)*"
                  maxLength={150}
                  value={form.data.slug}
                  onChange={(event) => form.setData('slug', event.target.value)}
                />
              </label>
              <label className="text-sm sm:col-span-2">
                {t('commerce.description')}
                <textarea
                  className={inputClass}
                  maxLength={5000}
                  value={form.data.description}
                  onChange={(event) =>
                    form.setData('description', event.target.value)
                  }
                />
              </label>
              <label className="text-sm">
                {t('commerce.program')}
                <select
                  className={inputClass}
                  value={form.data.program}
                  onChange={(event) =>
                    form.setData({
                      ...form.data,
                      program: event.target.value as 'B' | 'C',
                      pv: event.target.value === 'C' ? '500' : '250',
                      activity_periods: event.target.value === 'C' ? 15 : 8,
                    })
                  }
                >
                  <option>B</option>
                  <option>C</option>
                </select>
              </label>
              <label className="text-sm">
                PV
                <input
                  className={inputClass}
                  required
                  inputMode="decimal"
                  value={form.data.pv}
                  onChange={(event) => form.setData('pv', event.target.value)}
                />
              </label>
              {['UZ', 'KZ'].map((market) => (
                <label className="text-sm" key={market}>
                  {t('commerce.price')} · {market} · {t('commerce.units')}
                  <input
                    className={inputClass}
                    required
                    inputMode="decimal"
                    value={form.data.prices[market] ?? ''}
                    onChange={(event) =>
                      form.setData('prices', {
                        ...form.data.prices,
                        [market]: event.target.value,
                      })
                    }
                  />
                </label>
              ))}
              <label className="text-sm">
                {t('commerce.duration')}
                <input
                  className={inputClass}
                  type="number"
                  min="1"
                  max="1200"
                  required
                  value={form.data.activity_periods}
                  onChange={(event) =>
                    form.setData('activity_periods', Number(event.target.value))
                  }
                />
              </label>
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.data.is_active}
                  onChange={(event) =>
                    form.setData('is_active', event.target.checked)
                  }
                />
                {t('commerce.active')}
              </label>
            </div>
          </div>
        </section>
        <section className={panelClass}>
          <div className="mb-5 flex flex-wrap justify-between gap-3">
            <h2 className="text-lg font-semibold">
              02 · {t('commerce.variants')}
            </h2>
            <button
              type="button"
              className="text-sm text-brand-purple"
              onClick={() => {
                form.setData('variants', [
                  ...form.data.variants,
                  emptyVariant(),
                ]);
                setExpanded(form.data.variants.length);
              }}
            >
              + {t('commerce.addVariant')}
            </button>
          </div>
          <div className="grid gap-5 lg:grid-cols-[200px_minmax(0,1fr)]">
            <nav
              className="flex flex-wrap content-start gap-2 lg:flex-col"
              aria-label={t('commerce.variants')}
            >
              {form.data.variants.map((item, index) => (
                <button
                  type="button"
                  key={item.id ?? `new-${index}`}
                  className={`rounded-xl border p-3 text-left text-sm ${index === expanded ? 'border-brand-action bg-brand-action-soft' : 'border-default-200'}`}
                  onClick={() => setExpanded(index)}
                >
                  {item.name || `${t('commerce.variant')} ${index + 1}`}
                  <span className="mt-1 block text-xs text-default-500">
                    {item.products.length} ·{' '}
                    {t(
                      item.is_active ? 'commerce.active' : 'commerce.inactive',
                    )}
                  </span>
                </button>
              ))}
            </nav>
            {variant && (
              <div className="grid gap-5">
                <div className="grid items-start gap-4 sm:grid-cols-[120px_minmax(0,1fr)]">
                  <ImageField
                    previous={variant.remove_image ? null : variant.image_url}
                    file={variant.image}
                    onChange={(image) =>
                      updateVariant({ image, remove_image: false })
                    }
                    onRemove={() =>
                      updateVariant({ image: null, remove_image: true })
                    }
                  />
                  <div>
                    <label className="text-sm">
                      {t('commerce.variant')}
                      <input
                        className={inputClass}
                        required
                        maxLength={150}
                        value={variant.name}
                        onChange={(event) =>
                          updateVariant({ name: event.target.value })
                        }
                      />
                    </label>
                    <label className="mt-4 flex items-center gap-2 text-sm">
                      <input
                        type="checkbox"
                        checked={variant.is_active}
                        onChange={(event) =>
                          updateVariant({ is_active: event.target.checked })
                        }
                      />
                      {t('commerce.active')}
                    </label>
                    <label className="mt-4 block text-sm">
                      {t('commerce.description')}
                      <textarea
                        className={inputClass}
                        value={variant.description}
                        onChange={(event) =>
                          updateVariant({ description: event.target.value })
                        }
                      />
                    </label>
                  </div>
                </div>
                <ProductPicker
                  value={variant.products}
                  onChange={(products) => updateVariant({ products })}
                />
                {variant.id === null && form.data.variants.length > 1 && (
                  <button
                    type="button"
                    className="text-left text-sm text-danger"
                    onClick={() => {
                      form.setData(
                        'variants',
                        form.data.variants.filter(
                          (_, index) => index !== expanded,
                        ),
                      );
                      setExpanded(0);
                    }}
                  >
                    {t('commerce.remove')}
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
        <div className="flex justify-end">
          <button className={buttonClass} disabled={form.processing}>
            {t('commerce.save')}
          </button>
        </div>
      </form>
    </>
  );
}
function ImageField({
  previous,
  file,
  onChange,
  onRemove,
}: {
  previous: string | null;
  file: File | null;
  onChange: (file: File | null) => void;
  onRemove: () => void;
}) {
  const { t } = useTranslation();
  const [preview, setPreview] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (!file) {
      setPreview(null);
      if (input.current) input.current.value = '';
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const src = preview ?? previous;
  return (
    <div>
      <div className="mb-3 flex aspect-square items-center justify-center rounded-xl border border-dashed border-default-300 bg-default-50">
        {src ? (
          <img
            src={src}
            alt={t('commerce.image')}
            className="size-full rounded-xl object-contain"
          />
        ) : (
          <span className="p-4 text-center text-xs text-default-400">
            {t('commerce.imageMissing')}
          </span>
        )}
      </div>
      <label className="block text-xs text-default-500">
        {t('commerce.image')}
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif"
          className="mt-2 w-full text-xs"
          onChange={(event) => onChange(event.target.files?.[0] ?? null)}
        />
      </label>
      {src && (
        <button
          type="button"
          className="mt-3 text-xs text-danger"
          onClick={onRemove}
        >
          {t('commerce.remove')}
        </button>
      )}
    </div>
  );
}
PackageForm.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
