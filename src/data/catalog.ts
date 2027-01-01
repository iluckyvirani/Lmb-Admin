/** Catalog mock data — products, services, categories */

export type PublishStatus = "published" | "draft" | "archived";

export type AdminProduct = {
  id: string;
  title: string;
  slug: string;
  vendor: string;
  /** Real vendor id (set once hydrated from the API) — required to persist saves */
  vendorId?: string;
  category: string;
  subcategory: string;
  price: number;
  mrp: number;
  stock: number;
  status: PublishStatus;
  featured: boolean;
  /** Cover / list thumbnail */
  image: string;
  /** Storefront gallery (first = cover) */
  images: string[];
  description: string;
  tags: string[];
  /** Spec key → value shown on product page */
  specs: Record<string, string>;
  deliveryDaysMin: number;
  deliveryDaysMax: number;
  codAvailable: boolean;
  rating: number;
};

export type AdminService = {
  id: string;
  title: string;
  slug: string;
  partner: string;
  category: string;
  priceFrom: number;
  durationHours: number;
  bookingLeadDays: number;
  status: PublishStatus;
  featured: boolean;
  /** Cover / list thumbnail (first gallery image) */
  image: string;
  /** Full storefront gallery (first = cover) */
  images: string[];
  /** Short summary under title on storefront */
  description: string;
  /** Longer “About this service” copy */
  details: string;
  /** What’s included — shown as bullets */
  includes: string[];
  /** Cities / regions covered */
  locationCoverage: string[];
  rating: number;
};

export type AdminCategory = {
  id: string;
  label: string;
  slug: string;
  kind: "product" | "service";
  parent?: string;
  visible: boolean;
  count: number;
};

export const SERVICE_CATEGORIES = [
  "Wedding",
  "Kitty Party",
  "Birthday",
  "Catering",
  "DJ Booking",
  "Molecular Bar",
  "Bartending",
  "Corporate",
  "Workshops",
] as const;

/** No demo products — the catalog starts empty until added via the admin UI. */
export const SEED_PRODUCTS: AdminProduct[] = [];

/** No demo services — the real (mock) service catalog hydrates from the API. */
export const SEED_SERVICES: AdminService[] = [];

/** Service categories have no backend table (services are a fixed API-mock catalog) — this is the fixed taxonomy the service form picks from. */
export const SEED_CATEGORIES: AdminCategory[] = SERVICE_CATEGORIES.map(
  (label, i) => ({
    id: `sc-${i}`,
    label,
    slug: label.toLowerCase().replace(/\s+/g, "-"),
    kind: "service" as const,
    visible: true,
    count: 0,
  }),
);

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function slugify(text: string) {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}
