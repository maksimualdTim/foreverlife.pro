import { Head, Link, router, useForm } from '@inertiajs/react';
import { useRef, useState, type FormEvent, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OfficeShell } from '@/features/office/components/office-shell';
import { RichTextEditor } from '@/components/rich-text-editor';
import {
  productLocales,
  type ProductData,
  type ProductLocale,
  type ProductTranslation,
} from './types';

type Props = { product: ProductData | null; saveUrl: string; indexUrl: string };
const inputClass =
  'mt-2 w-full rounded-xl border border-default-200 bg-content1 px-4 py-3 text-sm text-foreground outline-none focus:border-brand-action focus:ring-2 focus:ring-brand-action/10';

export default function ProductFormPage({ product, saveUrl, indexUrl }: Props) {
  const { t } = useTranslation();
  const [locale, setLocale] = useState<ProductLocale>('ru');
  const [tab, setTab] = useState<'content' | 'details'>('content');
  const fileInput = useRef<HTMLInputElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const emptyTranslation = (): ProductTranslation => ({
    name: '',
    category: '',
    product_type: '',
    short_description: '',
    details: [{ title: '', content: '' }],
  });
  const form = useForm({
    slug: product?.slug ?? '',
    category_key: product?.category_key ?? 'cosmetics',
    sku: product?.sku ?? '',
    translations: product?.translations ?? {
      ru: emptyTranslation(),
      kk: emptyTranslation(),
      uz: emptyTranslation(),
    },
    regions: {
      uz: { price: '0.00', pv: 0, stock: 0, ...product?.regions.uz },
      kk: { price: '0.00', pv: 0, stock: 0, ...product?.regions.kk },
    },
    gallery: product?.gallery.map((image) => image.src) ?? [],
    images: [] as File[],
  });
  const errors = form.errors as Record<string, string>;
  const text = form.data.translations[locale];
  const updateTranslation = <K extends keyof ProductTranslation>(
    field: K,
    value: ProductTranslation[K],
  ) => {
    form.setData('translations', {
      ...form.data.translations,
      [locale]: { ...text, [field]: value },
    });
  };
  const submit = (event: FormEvent) => {
    event.preventDefault();
    form.transform((data) => (product ? { ...data, _method: 'put' } : data));
    form.post(saveUrl, {
      forceFormData: true,
      preserveScroll: true,
      onSuccess: (page) => {
        const saved = page.props.product as ProductData;
        form.setData(
          'gallery',
          saved.gallery.map((image) => image.src),
        );
        form.setData('images', []);
        if (fileInput.current) fileInput.current.value = '';
      },
    });
  };
  const remove = () => {
    setDeleting(true);
    router.delete(saveUrl, { onFinish: () => setDeleting(false) });
  };
  const title = t(product ? 'shop.edit' : 'shop.create');

  return (
    <>
      <Head title={title} />
      <form onSubmit={submit} className="mx-auto max-w-6xl">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href={indexUrl}
              className="text-sm text-default-500 hover:underline"
            >
              ← {t('shop.products')}
            </Link>
            <h1 className="mt-2 text-2xl font-semibold">{title}</h1>
          </div>
          <button
            type="submit"
            disabled={form.processing || deleting}
            className="rounded-xl bg-brand-action px-6 py-3 text-sm font-semibold text-white disabled:opacity-50"
          >
            {t(form.processing ? 'shop.saving' : 'shop.save')}
          </button>
        </header>
        {Object.keys(errors).length > 0 && (
          <div
            role="alert"
            className="mb-5 rounded-xl border border-danger/30 bg-danger/5 p-4 text-sm text-danger"
          >
            <p className="font-semibold">{t('shop.fixErrors')}</p>
            <ul className="mt-2 list-inside list-disc">
              {Object.entries(errors).map(([field, message]) => (
                <li key={field}>{message}</li>
              ))}
            </ul>
          </div>
        )}
        {form.recentlySuccessful && (
          <p role="status" className="mb-5 text-sm text-success">
            {t('shop.saved')}
          </p>
        )}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-6">
            <section className="space-y-5 rounded-2xl border border-default-200 bg-content1 p-5 sm:p-6">
              <div
                className="flex flex-wrap gap-2"
                role="group"
                aria-label={t('shop.language')}
              >
                {productLocales.map((language) => (
                  <button
                    key={language}
                    type="button"
                    aria-pressed={locale === language}
                    onClick={() => setLocale(language)}
                    className={`rounded-lg px-4 py-2 text-sm font-semibold ${locale === language ? 'bg-brand-action text-white' : 'bg-default-100 text-default-600'}`}
                  >
                    {language.toUpperCase()}
                    {Object.keys(errors).some((field) =>
                      field.startsWith(`translations.${language}.`),
                    )
                      ? ' •'
                      : ''}
                  </button>
                ))}
              </div>
              <div
                className="flex gap-4 border-b border-default-200"
                role="group"
                aria-label={t('shop.content')}
              >
                {(['content', 'details'] as const).map((section) => (
                  <button
                    key={section}
                    type="button"
                    aria-pressed={tab === section}
                    onClick={() => setTab(section)}
                    className={`border-b-2 pb-3 text-sm font-medium ${tab === section ? 'border-brand-action text-brand-action' : 'border-transparent text-default-500'}`}
                  >
                    {t(`shop.${section}`)}
                  </button>
                ))}
              </div>
              {tab === 'content' ? (
                <>
                  {(['name', 'category', 'product_type'] as const).map(
                    (field) => (
                      <Field
                        key={field}
                        label={`${t(`shop.${field}`)} · ${locale.toUpperCase()}`}
                        error={errors[`translations.${locale}.${field}`]}
                      >
                        <input
                          aria-label={`${t(`shop.${field}`)} · ${locale.toUpperCase()}`}
                          value={text[field]}
                          maxLength={255}
                          onChange={(event) =>
                            updateTranslation(field, event.target.value)
                          }
                          className={inputClass}
                        />
                      </Field>
                    ),
                  )}
                  <RichTextEditor
                    key={`description-${locale}`}
                    id={`description-${locale}`}
                    label={`${t('shop.short_description')} · ${locale.toUpperCase()}`}
                    value={text.short_description}
                    onChange={(value) =>
                      updateTranslation('short_description', value)
                    }
                    error={errors[`translations.${locale}.short_description`]}
                  />
                </>
              ) : (
                <div className="space-y-6">
                  {text.details.map((section, index) => (
                    <div
                      key={`${locale}-${index}`}
                      className="space-y-3 rounded-xl border border-default-200 p-4"
                    >
                      <Field
                        label={t('shop.sectionTitle')}
                        error={
                          errors[
                            `translations.${locale}.details.${index}.title`
                          ]
                        }
                      >
                        <input
                          aria-label={`${t('shop.sectionTitle')} ${index + 1}`}
                          className={inputClass}
                          value={section.title}
                          maxLength={255}
                          onChange={(event) =>
                            updateTranslation(
                              'details',
                              text.details.map((item, current) =>
                                current === index
                                  ? { ...item, title: event.target.value }
                                  : item,
                              ),
                            )
                          }
                        />
                      </Field>
                      <RichTextEditor
                        id={`details-${locale}-${index}`}
                        label={t('shop.sectionContent')}
                        value={section.content}
                        onChange={(value) =>
                          updateTranslation(
                            'details',
                            text.details.map((item, current) =>
                              current === index
                                ? { ...item, content: value }
                                : item,
                            ),
                          )
                        }
                        error={
                          errors[
                            `translations.${locale}.details.${index}.content`
                          ]
                        }
                      />
                      <button
                        type="button"
                        disabled={text.details.length === 1}
                        className="text-sm text-danger disabled:opacity-30"
                        onClick={() =>
                          updateTranslation(
                            'details',
                            text.details.filter(
                              (_, current) => current !== index,
                            ),
                          )
                        }
                      >
                        {t('shop.removeSection')}
                      </button>
                    </div>
                  ))}
                  <button
                    type="button"
                    disabled={text.details.length >= 20}
                    className="text-sm font-semibold text-brand-action disabled:opacity-50"
                    onClick={() =>
                      updateTranslation('details', [
                        ...text.details,
                        { title: '', content: '' },
                      ])
                    }
                  >
                    + {t('shop.addSection')}
                  </button>
                </div>
              )}
            </section>
            <section className="space-y-4 rounded-2xl border border-default-200 bg-content1 p-5 sm:p-6">
              <h2 className="font-semibold">{t('shop.gallery')}</h2>
              <p className="text-xs text-default-500">
                {t('shop.galleryHelp')}
              </p>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {form.data.gallery.map((src, index) => (
                  <div
                    key={src}
                    className="rounded-xl border border-default-200 p-2"
                  >
                    <img
                      src={src}
                      alt={`${t('shop.image')} ${index + 1}`}
                      className="h-32 w-full rounded-lg object-cover"
                    />
                    <div className="mt-2 flex flex-wrap justify-between gap-2 text-xs">
                      <button
                        type="button"
                        disabled={index === 0}
                        aria-label={t('shop.moveImage')}
                        className="text-brand-action disabled:opacity-30"
                        onClick={() => {
                          const gallery = [...form.data.gallery];
                          [gallery[index - 1], gallery[index]] = [
                            gallery[index],
                            gallery[index - 1],
                          ];
                          form.setData('gallery', gallery);
                        }}
                      >
                        ←
                      </button>
                      <button
                        type="button"
                        className="text-danger"
                        onClick={() =>
                          form.setData(
                            'gallery',
                            form.data.gallery.filter((image) => image !== src),
                          )
                        }
                      >
                        {t('shop.remove')}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <Field label={t('shop.upload')} error={errors.gallery}>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  className="mt-2 block w-full text-sm"
                  onChange={(event) =>
                    form.setData('images', Array.from(event.target.files ?? []))
                  }
                />
              </Field>
              {form.data.images.map((image, index) => (
                <p
                  key={`${image.name}-${index}`}
                  className="text-xs text-default-500"
                >
                  {image.name}
                </p>
              ))}
              {form.progress && (
                <progress
                  className="w-full"
                  max="100"
                  value={form.progress.percentage}
                  aria-label={t('shop.upload')}
                />
              )}
            </section>
          </div>
          <aside className="space-y-6">
            <section className="space-y-4 rounded-2xl border border-default-200 bg-content1 p-5">
              <Field label={t('shop.slug')} error={errors.slug}>
                <input
                  value={form.data.slug}
                  onChange={(event) => form.setData('slug', event.target.value)}
                  className={inputClass}
                  maxLength={180}
                  required
                />
              </Field>
              <Field label={t('shop.collection')} error={errors.category_key}>
                <select
                  value={form.data.category_key}
                  onChange={(event) =>
                    form.setData('category_key', event.target.value)
                  }
                  className={inputClass}
                >
                  <option value="cosmetics">{t('shop.cosmetics')}</option>
                  <option value="perfumery">{t('shop.perfumery')}</option>
                </select>
              </Field>
              <Field label="SKU" error={errors.sku}>
                <input
                  value={form.data.sku}
                  onChange={(event) => form.setData('sku', event.target.value)}
                  className={inputClass}
                  maxLength={100}
                />
              </Field>
            </section>
            {(['uz', 'kk'] as const).map((region) => (
              <section
                key={region}
                className="space-y-4 rounded-2xl border border-default-200 bg-content1 p-5"
              >
                <h2 className="font-semibold">
                  {region === 'uz' ? 'Uzbekiston' : 'Qazaqstan'} ·{' '}
                  {t('commerce.units')}
                </h2>
                {(['price', 'pv', 'stock'] as const).map((field) => (
                  <Field
                    key={field}
                    label={t(`shop.${field}`)}
                    error={errors[`regions.${region}.${field}`]}
                  >
                    <input
                      type="number"
                      min="0"
                      max={field === 'price' ? '999999999999.99' : '2147483647'}
                      step={field === 'price' ? '0.01' : '1'}
                      required
                      value={form.data.regions[region][field]}
                      onChange={(event) =>
                        form.setData('regions', {
                          ...form.data.regions,
                          [region]: {
                            ...form.data.regions[region],
                            [field]: event.target.value,
                          },
                        })
                      }
                      className={inputClass}
                    />
                  </Field>
                ))}
              </section>
            ))}
            {product && (
              <section className="rounded-2xl border border-danger/20 bg-content1 p-5">
                {confirmDelete ? (
                  <>
                    <p className="text-sm">{t('shop.deleteConfirm')}</p>
                    <div className="mt-4 flex gap-4">
                      <button
                        type="button"
                        disabled={deleting || form.processing}
                        onClick={remove}
                        className="text-sm font-semibold text-danger"
                      >
                        {t('shop.delete')}
                      </button>
                      <button
                        type="button"
                        disabled={deleting}
                        onClick={() => setConfirmDelete(false)}
                        className="text-sm text-default-500"
                      >
                        {t('shop.cancel')}
                      </button>
                    </div>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className="text-sm text-danger"
                  >
                    {t('shop.delete')}
                  </button>
                )}
              </section>
            )}
          </aside>
        </div>
      </form>
    </>
  );
}

function Field({
  label,
  error,
  children,
}: {
  label: string;
  error?: string;
  children: ReactNode;
}) {
  return (
    <div>
      <label className="block text-sm font-medium">
        {label}
        {children}
      </label>
      {error && (
        <p role="alert" className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}
ProductFormPage.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
