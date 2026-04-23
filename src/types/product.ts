// ============================================================
// Leader Computers — TypeScript Types
// Source of truth: leader-wiki/wiki/schema/
// ============================================================

// ========================
// Product Catalogue
// ========================

/**
 * Flat category. Leader has exactly 8: Desktops, Workstations,
 * Notebooks, Copilot+ PCs, Servers, Mini PCs, All-in-Ones,
 * Resistance Gaming. No sub-categories.
 */
export type ProductCategory = {
  id: string;
  name: string;
  slug: string;
};

/**
 * A single orderable or configurable product.
 *
 * Dual pricing: rrp_inc_gst is the public retail price (inc GST).
 * dbp_ex_gst is the dealer/business price (ex GST). Both are
 * always present — which one is shown depends on auth state.
 *
 * When is_configurable = true, rrp_inc_gst / dbp_ex_gst are the
 * *base* prices (all options at default). The actual price for a
 * configured variant comes from PRODUCT_VARIANT.
 */
export type Product = {
  id: string;
  category_id: string;
  sku: string;
  name: string;
  /** Legacy field — retained in DB, not surfaced in UI. */
  system_code: string | null;
  is_configurable: boolean;
  rrp_inc_gst: number;
  dbp_ex_gst: number;
  /** Arbitrary spec key-value pairs stored as jsonb. No enforced shape. */
  specs: Record<string, string | number | boolean> | null;
  is_active: boolean;
  created_at: string;
};

/** A product with its category joined in. */
export type ProductWithCategory = Product & {
  category: ProductCategory;
};

export type ProductImage = {
  id: string;
  product_id: string;
  url: string;
  alt_text: string;
  /** Usage hint: "hero" | "gallery" | "thumbnail" — not a DB enum. */
  context: string;
  sort_order: number;
  is_primary: boolean;
};

// ========================
// Configurator
// (only applies when Product.is_configurable = true)
// ========================

/**
 * A configurable dimension of a product, e.g. "RAM", "Storage",
 * "Warranty". One product has many option groups.
 *
 * is_required = false means an optional add-on group
 * (e.g. Office, Antivirus, Monitor).
 */
export type OptionGroup = {
  id: string;
  product_id: string;
  name: string;
  slug: string;
  sort_order: number;
  is_required: boolean;
};

/**
 * A single selectable choice within an option group.
 *
 * Delta pricing: dbp_delta_ex_gst / rrp_delta_inc_gst are offsets
 * from the base product price. Can be negative (downgrade). Zero means
 * no price change (this is the default option's delta).
 *
 * Stock is tracked at this level, not at the variant level. A component
 * being out of stock affects every variant that includes it.
 */
export type OptionItem = {
  id: string;
  option_group_id: string;
  part_num: string;
  name: string;
  is_default: boolean;
  available_stock: number;
  dbp_delta_ex_gst: number;
  rrp_delta_inc_gst: number;
  is_active: boolean;
};

/**
 * The jsonb shape used for PRODUCT_VARIANT.selected_options.
 * Keys are OPTION_GROUP.slug, values are OPTION_ITEM.part_num.
 * Optional groups that were not selected use null.
 *
 * Example: { "ram": "MEM-16G-DDR5", "warranty": "WTY-3YR-CORP", "monitor": null }
 */
export type SelectedOptions = Record<string, string | null>;

/**
 * A pre-computed variant record representing one specific combination
 * of options for a configurable product.
 *
 * Prices are pre-computed (not derived at query time) and must be
 * regenerated when base prices or deltas change.
 */
export type ProductVariant = {
  id: string;
  product_id: string;
  sku: string;
  selected_options: SelectedOptions;
  final_dbp_ex_gst: number;
  final_rrp_inc_gst: number;
  is_active: boolean;
  created_at: string;
};

// ========================
// Pricing Tiers
// (reseller-facing only — not used for consumer RRP)
// ========================

export type PricingTier = {
  id: string;
  name: string;
  code: string;
  description: string;
};

export type DiscountType = "percentage" | "fixed";

/**
 * A discount rule for a specific pricing tier.
 * Either product_id or category_id must be set (not both, not neither)
 * — but this is enforced at the application layer, not the DB.
 * See open-questions.md OQ-004.
 */
export type PricingTierRule = {
  id: string;
  pricing_tier_id: string;
  /** Null if the rule targets a category instead of a specific product. */
  product_id: string | null;
  /** Null if the rule targets a specific product instead of a category. */
  category_id: string | null;
  discount_type: DiscountType;
  discount_value: number;
  min_quantity: number;
};

// ========================
// Resellers
// ========================

/**
 * An authorised reseller. lat/lng are populated at import time
 * for checkout geo-routing. Routing breaks if these are null.
 */
export type Reseller = {
  id: string;
  pricing_tier_id: string;
  company_name: string;
  slug: string;
  contact_email: string;
  phone: string;
  address: string;
  region: string;
  /** AU state code, e.g. "VIC", "NSW". */
  state: string;
  lat: number;
  lng: number;
  is_active: boolean;
};

/** Junction table: which product categories a reseller is authorised for. */
export type ResellerCategory = {
  reseller_id: string;
  category_id: string;
};

// ========================
// Support Assets
// ========================

export type AssetType = "driver" | "firmware" | "manual" | "utility";

/**
 * A downloadable file scoped to a product category (not an individual product).
 * Multiple versions of the same asset coexist — sort by released_at DESC for latest.
 */
export type SupportAsset = {
  id: string;
  category_id: string;
  title: string;
  /** Not a DB enum — validate at application layer. */
  asset_type: AssetType;
  version: string;
  file_url: string;
  /** OS slug, e.g. "win11". One record per OS version. */
  os_compatibility: string;
  released_at: string;
  is_active: boolean;
};

// ========================
// Order Intent
// (checkout analytics — not a transactional order table)
// ========================

export type OrderIntentStatus =
  | "draft"
  | "submitted"
  | "routed"
  | "routing_failed"
  | "completed"
  | "cancelled";

/** A single line in the cart snapshot stored on ORDER_INTENT.items. */
export type OrderIntentItem = {
  sku: string;
  name: string;
  quantity: number;
  /** Null for non-configurable products. */
  variant_sku: string | null;
  /** Price at time of checkout — snapshot, not a live reference. */
  rrp_inc_gst: number;
};

/**
 * Written at add-to-cart as a `draft`, then updated through
 * checkout and routing. Customer fields are null while draft.
 *
 * This is a checkout analytics table, not a transactional order.
 * No payment processing occurs here.
 */
export type OrderIntent = {
  id: string;
  created_at: string;
  updated_at: string;
  status: OrderIntentStatus;
  /** Null when status is "draft" or "routing_failed". */
  reseller_id: string | null;
  /** All customer fields are null in "draft" state. */
  customer_name: string | null;
  customer_email: string | null;
  customer_postcode: string | null;
  customer_phone: string | null;
  customer_address: string | null;
  /** AU state code derived from postcode. Null in "draft". */
  state: string | null;
  /** Cart snapshot array. Written at add-to-cart; updated on cart changes. */
  items: OrderIntentItem[];
  /** Sum of item RRPs. Null in "draft". */
  total_rrp_inc_gst: number | null;
  /**
   * Distance in km to the assigned reseller.
   * If > 50km, the confirmation page shows a "contact Leader directly" message.
   */
  routing_distance_km: number | null;
};

// ========================
// Cart
// (client-side state only — no DB table)
// ========================

/**
 * A single item in the client-side cart.
 * The cart is an intent basket — it feeds ORDER_INTENT at checkout.
 */
export type CartItem = {
  product: Product;
  quantity: number;
  /**
   * Set when the user has configured a configurable product.
   * Null for non-configurable products.
   */
  variant: ProductVariant | null;
  /**
   * The option group/item selections that produced the variant,
   * kept for display purposes (showing what was chosen).
   */
  selected_options: SelectedOptions | null;
};

export type Cart = {
  items: CartItem[];
};
