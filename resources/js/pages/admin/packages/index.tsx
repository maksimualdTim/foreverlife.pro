import { Link, useForm } from '@inertiajs/react';
import { useState, type ReactNode } from 'react';
import { useTranslation } from 'react-i18next';
import { OfficeShell } from '@/features/office/components/office-shell';
import {
  Heading,
  Errors,
  inputClass,
  buttonClass,
  panelClass,
  money,
} from '@/features/commerce/components';
import { ProductPicker } from '@/features/commerce/product-picker';
import type { Package, UpgradeRule } from '@/features/commerce/types';
import { formatMinorUnits, moneyToMinorUnits } from '@/features/wallet/money';

type Props = { packages: Package[]; rules: UpgradeRule[] };
export default function Packages({ packages, rules }: Props) {
  const { t } = useTranslation();
  const [editing, setEditing] = useState<number | 'new' | null>(null);
  return (
    <>
      <Heading title={t('commerce.managePackages')} />
      <div className="mb-6 flex justify-end">
        <Link href="/office/admin/packages/create" className={buttonClass}>
          + {t('commerce.create')}
        </Link>
      </div>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {packages.map((pkg) => (
          <Link
            href={`/office/admin/packages/${pkg.id}/edit`}
            key={pkg.id}
            className={panelClass}
          >
            <div className="flex gap-4">
              {pkg.image_url && (
                <img
                  src={pkg.image_url}
                  alt=""
                  className="size-20 rounded-xl bg-white object-contain"
                />
              )}
              <div>
                <p className="text-xs font-semibold text-brand-purple">
                  {t('commerce.program')} {pkg.program}
                </p>
                <h2 className="mt-2 text-lg font-semibold">{pkg.name}</h2>
                <p className="mt-2 text-xs text-default-500">
                  {t(pkg.is_active ? 'commerce.active' : 'commerce.inactive')} ·{' '}
                  {pkg.variants.length} {t('commerce.variants')}
                </p>
              </div>
            </div>
            <p className="mt-5 text-sm">
              {pkg.pv} PV · {pkg.activity_periods} {t('commerce.periods')}
            </p>
            <p className="mt-2 text-sm text-default-500">
              UZ · {money(pkg.prices.UZ ?? '0')} / KZ ·{' '}
              {money(pkg.prices.KZ ?? '0')} {t('commerce.units')}
            </p>
          </Link>
        ))}
      </div>
      <section className={`${panelClass} mt-8`}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-semibold">
            {t('commerce.upgradeRules')}
          </h2>
          <button
            type="button"
            className={buttonClass}
            onClick={() => setEditing(editing === 'new' ? null : 'new')}
          >
            + {t('commerce.create')}
          </button>
        </div>
        <p className="mt-3 text-sm text-default-500">
          {t('commerce.upgradeRule')}
        </p>
        {editing === 'new' && <RuleEditor key="new" packages={packages} />}
        <div className="mt-5 divide-y divide-default-100">
          {rules.map((rule) => (
            <div key={rule.id} className="py-5">
              <button
                type="button"
                className="flex w-full flex-wrap justify-between gap-3 text-left text-sm"
                onClick={() => setEditing(editing === rule.id ? null : rule.id)}
              >
                <span>
                  <strong>
                    {rule.source_variant.package?.name} /{' '}
                    {rule.source_variant.name}
                  </strong>{' '}
                  →{' '}
                  <strong>
                    {rule.target_variant.package?.name} /{' '}
                    {rule.target_variant.name}
                  </strong>
                  <span className="mt-2 block text-xs text-default-500">
                    {rule.market} ·{' '}
                    {t(
                      rule.is_active ? 'commerce.active' : 'commerce.inactive',
                    )}
                  </span>
                </span>
                <span className="text-brand-purple">{t('commerce.edit')}</span>
              </button>
              {editing === rule.id && (
                <RuleEditor key={rule.id} packages={packages} rule={rule} />
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
function RuleEditor({
  packages,
  rule,
}: {
  packages: Package[];
  rule?: UpgradeRule;
}) {
  const { t } = useTranslation();
  const [sourcePackage, setSourcePackage] = useState(
    String(rule?.source_variant.package_id ?? ''),
  );
  const [targetPackage, setTargetPackage] = useState(
    String(rule?.target_variant.package_id ?? ''),
  );
  const [sourceQuery, setSourceQuery] = useState('');
  const [targetQuery, setTargetQuery] = useState('');
  const [sourceVariantQuery, setSourceVariantQuery] = useState('');
  const [targetVariantQuery, setTargetVariantQuery] = useState('');
  const form = useForm({
    source_variant_id: String(rule?.source_variant_id ?? ''),
    target_variant_id: String(rule?.target_variant_id ?? ''),
    market: rule?.market ?? 'UZ',
    is_active: rule?.is_active ?? true,
    products:
      rule?.products.map((product) => ({
        product_id: String(product.id),
        quantity: product.pivot?.quantity ?? 1,
        product,
      })) ?? [],
  });
  const source = packages.find((pkg) => String(pkg.id) === sourcePackage);
  const target = packages.find((pkg) => String(pkg.id) === targetPackage);
  const price =
    moneyToMinorUnits(target?.prices[form.data.market] ?? '0') -
    moneyToMinorUnits(source?.prices[form.data.market] ?? '0');
  const pv =
    moneyToMinorUnits(target?.pv ?? '0') - moneyToMinorUnits(source?.pv ?? '0');
  return (
    <form
      className="mt-6 grid gap-5 rounded-xl bg-default-50 p-4 sm:p-6"
      onSubmit={(event) => {
        event.preventDefault();
        form.transform((data) => ({
          ...data,
          products: data.products.map(({ product_id, quantity }) => ({
            product_id,
            quantity,
          })),
        }));
        if (rule)
          form.patch(`/office/admin/package-upgrade-rules/${rule.id}`, {
            preserveScroll: true,
          });
        else
          form.post('/office/admin/package-upgrade-rules', {
            preserveScroll: true,
          });
      }}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        {(['source', 'target'] as const).map((side) => {
          const selected = side === 'source' ? sourcePackage : targetPackage;
          const selectedPackage = side === 'source' ? source : target;
          const query = side === 'source' ? sourceQuery : targetQuery;
          const variantQuery =
            side === 'source' ? sourceVariantQuery : targetVariantQuery;
          return (
            <fieldset
              key={side}
              className="rounded-xl border border-default-200 p-4"
            >
              <legend className="px-2 text-sm font-semibold">
                {t(`commerce.${side}`)}
              </legend>
              <label className="text-xs text-default-500">
                {t('commerce.search')}
                <input
                  className={inputClass}
                  value={query}
                  onChange={(event) =>
                    side === 'source'
                      ? setSourceQuery(event.target.value)
                      : setTargetQuery(event.target.value)
                  }
                />
              </label>
              <label className="mt-3 block text-sm">
                {t('commerce.packages')}
                <select
                  className={inputClass}
                  required
                  value={selected}
                  onChange={(event) => {
                    if (side === 'source') setSourcePackage(event.target.value);
                    else setTargetPackage(event.target.value);
                    form.setData(`${side}_variant_id`, '');
                  }}
                >
                  <option value="">{t('commerce.choose')}</option>
                  {packages
                    .filter(
                      (pkg) =>
                        pkg.program === (side === 'source' ? 'B' : 'C') &&
                        (String(pkg.id) === selected ||
                          pkg.name
                            .toLocaleLowerCase()
                            .includes(query.toLocaleLowerCase())),
                    )
                    .map((pkg) => (
                      <option key={pkg.id} value={pkg.id}>
                        {pkg.name}
                      </option>
                    ))}
                </select>
              </label>
              <label className="mt-3 block text-sm">
                {t('commerce.search')} · {t('commerce.variant')}
                <input
                  type="search"
                  className={inputClass}
                  value={variantQuery}
                  disabled={!selectedPackage}
                  onChange={(event) =>
                    side === 'source'
                      ? setSourceVariantQuery(event.target.value)
                      : setTargetVariantQuery(event.target.value)
                  }
                />
              </label>
              <label className="mt-3 block text-sm">
                {t('commerce.variant')}
                <select
                  className={inputClass}
                  required
                  disabled={!selectedPackage}
                  value={form.data[`${side}_variant_id`]}
                  onChange={(event) =>
                    form.setData(`${side}_variant_id`, event.target.value)
                  }
                >
                  <option value="">{t('commerce.choose')}</option>
                  {selectedPackage?.variants
                    .filter(
                      (variant) =>
                        String(variant.id) ===
                          form.data[`${side}_variant_id`] ||
                        variant.name
                          .toLocaleLowerCase()
                          .includes(variantQuery.toLocaleLowerCase()),
                    )
                    .map((variant) => (
                      <option key={variant.id} value={variant.id}>
                        {variant.name}
                      </option>
                    ))}
                </select>
              </label>
            </fieldset>
          );
        })}
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="text-sm">
          {t('commerce.market')}
          <select
            className={inputClass}
            value={form.data.market}
            onChange={(event) => form.setData('market', event.target.value)}
          >
            <option>UZ</option>
            <option>KZ</option>
          </select>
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
      <h3 className="font-semibold">{t('commerce.additionalProducts')}</h3>
      <ProductPicker
        value={form.data.products}
        onChange={(products) => form.setData('products', products)}
      />
      <div className="rounded-xl border border-brand-purple/20 bg-white p-4 text-sm">
        <p>
          {t('commerce.price')}:{' '}
          <strong>
            {formatMinorUnits(price)} {t('commerce.units')}
          </strong>
        </p>
        <p className="mt-2">
          {t('commerce.additionalPv')}: <strong>{formatMinorUnits(pv)}</strong>
        </p>
        <p className="mt-2 text-xs text-default-500">
          {source?.name} → {target?.name}
        </p>
        {(price < 0n || pv < 0n) && (
          <p className="mt-2 text-danger">{t('commerce.routeInvalid')}</p>
        )}
      </div>
      <Errors errors={form.errors} />
      <button
        className={buttonClass}
        disabled={
          form.processing ||
          !form.data.source_variant_id ||
          !form.data.target_variant_id ||
          price < 0n ||
          pv < 0n
        }
      >
        {t('commerce.save')}
      </button>
    </form>
  );
}
Packages.layout = (page: ReactNode) => <OfficeShell>{page}</OfficeShell>;
