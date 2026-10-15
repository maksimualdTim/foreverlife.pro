export const productLocales = ['ru', 'kk', 'uz'] as const;
export type ProductLocale = (typeof productLocales)[number];
export type ProductTranslation = {
  name: string;
  category: string;
  product_type: string;
  short_description: string;
  details: { title: string; content: string }[];
};
export type RegionValues = {
  price: string;
  pv: number | string;
  stock: number | string;
};
export type ProductData = {
  id: number;
  slug: string;
  category_key: string;
  sku: string;
  translations: Record<ProductLocale, ProductTranslation>;
  gallery: { src: string; width: number; height: number }[];
  regions: Record<'uz' | 'kk', RegionValues>;
};
