export type Page<T> = {
  data: T[];
  links: { url: string | null; label: string; active: boolean }[];
};
export type Product = {
  id: number;
  sku: string;
  slug?: string;
  translations: Record<string, { name: string }>;
  gallery: { src: string }[];
  pivot?: { quantity: number };
};
export type Composition = {
  product_id: string;
  quantity: number;
  product: Product;
}[];
export type Variant = {
  id: number;
  package_id: number;
  name: string;
  description: string | null;
  image_url: string | null;
  is_active: boolean;
  products: Product[];
  package?: Package;
};
export type Package = {
  id: number;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  program: 'B' | 'C';
  prices: Record<string, string>;
  pv: string;
  activity_periods: number;
  is_active: boolean;
  variants: Variant[];
};
export type UpgradeRule = {
  id: number;
  source_variant_id: number;
  target_variant_id: number;
  market: string;
  is_active: boolean;
  products: Product[];
  source_variant: Variant;
  target_variant: Variant;
};
export type Activity = {
  is_active: boolean;
  program: string;
  personal_pv: string;
  personal_pv_without_upgrade: string;
  left_pv: string;
  right_pv: string;
  left_pv_without_upgrade: string;
  right_pv_without_upgrade: string;
  cashback: string;
  invite: string;
  binary: string;
  expires_at: string | null;
  recalculated_at: string | null;
};
export type Order = {
  id: number;
  public_id: string;
  type: string;
  wallet: string;
  status: string;
  total: string;
  original_total: string;
  exchange_rate: string;
  currency: string;
  pv: string;
  product_count: number;
  created_at: string;
  converted_at: string;
  delivered_at: string | null;
  delivery_method: string;
  delivery_snapshot: Record<string, string | null>;
  user_snapshot: { first_name: string; last_name: string; phone: string };
  items?: {
    id: number;
    type: string;
    name: string;
    sku: string;
    image: string | null;
    quantity: number;
    original_price: string;
    converted_price: string;
    line_total: string;
    pv: string;
    snapshot: Record<string, unknown>;
    contents: {
      product_id: number;
      name: string;
      image: string | null;
      quantity: number;
    }[];
  }[];
};
