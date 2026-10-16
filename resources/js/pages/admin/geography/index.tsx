import { router, useForm } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OfficeShell } from '@/features/office/components/office-shell';
import {
  Heading,
  Errors,
  Pager,
  panelClass,
  inputClass,
  buttonClass,
} from '@/features/commerce/components';
import type { Page } from '@/features/commerce/types';
type Region = { id: number; name: string; country: string };
type District = { id: number; name: string; region: Region };
export default function Geography({
  country,
  regions,
  districts,
  regionId,
}: {
  country: string;
  regions: Region[];
  districts: Page<District>;
  regionId: number | null;
}) {
  const { t } = useTranslation();
  const region = useForm({ country, name: '' });
  const district = useForm({ region_id: '', name: '' });
  return (
    <>
      <Heading title={t('commerce.geography')} />
      <div className="mb-5 flex flex-wrap gap-4">
        <label className="text-sm">
          {t('commerce.market')}
          <select
            className={inputClass}
            value={country}
            onChange={(event) =>
              router.get('/office/admin/geography', {
                country: event.target.value,
              })
            }
          >
            <option>UZ</option>
            <option>KZ</option>
          </select>
        </label>
        <label className="text-sm">
          {t('commerce.region')}
          <select
            className={inputClass}
            value={regionId ?? ''}
            onChange={(event) =>
              router.get('/office/admin/geography', {
                country,
                region_id: event.target.value,
              })
            }
          >
            <option value="">—</option>
            {regions.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <section className={panelClass}>
          <h2 className="mb-4 font-semibold">{t('commerce.region')}</h2>
          <form
            className="mb-5 flex items-end gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              region.transform((data) => ({ ...data, country }));
              region.post('/office/admin/regions', {
                onSuccess: () => region.reset('name'),
              });
            }}
          >
            <label className="flex-1 text-sm">
              {t('commerce.name')}
              <input
                className={inputClass}
                required
                maxLength={255}
                value={region.data.name}
                onChange={(event) => region.setData('name', event.target.value)}
              />
            </label>
            <button className={buttonClass} disabled={region.processing}>
              +
            </button>
          </form>
          <Errors errors={region.errors} />
          {regions.map((item) => (
            <NameEditor
              key={item.id}
              name={item.name}
              url={`/office/admin/regions/${item.id}`}
            />
          ))}
        </section>
        <section className={panelClass}>
          <h2 className="mb-4 font-semibold">{t('commerce.district')}</h2>
          <form
            className="mb-5 grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              district.post('/office/admin/districts', {
                onSuccess: () => district.reset('name'),
              });
            }}
          >
            <label className="text-sm">
              {t('commerce.region')}
              <select
                className={inputClass}
                required
                value={district.data.region_id}
                onChange={(event) =>
                  district.setData('region_id', event.target.value)
                }
              >
                <option value="">{t('commerce.choose')}</option>
                {regions.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="text-sm">
              {t('commerce.name')}
              <input
                className={inputClass}
                required
                value={district.data.name}
                onChange={(event) =>
                  district.setData('name', event.target.value)
                }
              />
            </label>
            <button className={buttonClass} disabled={district.processing}>
              {t('commerce.create')}
            </button>
          </form>
          <Errors errors={district.errors} />
          {districts.data.map((item) => (
            <NameEditor
              key={item.id}
              name={item.name}
              description={item.region.name}
              url={`/office/admin/districts/${item.id}`}
            />
          ))}
          <Pager links={districts.links} />
        </section>
      </div>
    </>
  );
}
function NameEditor({
  name,
  url,
  description,
}: {
  name: string;
  url: string;
  description?: string;
}) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState(false);
  const form = useForm({ name });
  return (
    <div className="border-t border-default-100 py-3">
      {editing ? (
        <form
          className="flex items-center gap-3"
          onSubmit={(event) => {
            event.preventDefault();
            form.patch(url, {
              preserveScroll: true,
              onSuccess: () => setEditing(false),
            });
          }}
        >
          <label className="flex-1 text-sm">
            <span className="sr-only">{t('commerce.name')}</span>
            <input
              className={inputClass}
              required
              value={form.data.name}
              onChange={(event) => form.setData('name', event.target.value)}
            />
          </label>
          <button className="text-sm text-brand-purple">
            {t('commerce.save')}
          </button>
        </form>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm">
            {name}
            {description && (
              <span className="mt-1 block text-xs text-default-500">
                {description}
              </span>
            )}
          </p>
          <div className="flex gap-3">
            <button
              type="button"
              className="text-xs text-brand-purple"
              onClick={() => setEditing(true)}
            >
              {t('commerce.edit')}
            </button>
            <button
              type="button"
              className="text-xs text-danger"
              onClick={() => router.delete(url, { preserveScroll: true })}
            >
              {t('commerce.remove')}
            </button>
          </div>
        </div>
      )}
      <Errors errors={form.errors} />
    </div>
  );
}
Geography.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
