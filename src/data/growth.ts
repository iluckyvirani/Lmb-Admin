/** Growth & content — coupons, banners, reviews. Empty until real data hydrates from the API. */

export type CouponType = "percent" | "flat";
export type CouponStatus = "active" | "scheduled" | "expired" | "disabled";

export type AdminCoupon = {
  id: string;
  code: string;
  type: CouponType;
  value: number;
  minCart: number;
  maxDiscount?: number;
  startsAt: string;
  expiresAt: string;
  usageLimit: number;
  usedCount: number;
  status: CouponStatus;
  note?: string;
};

export type BannerPlacement = "home_carousel" | "mid_promo";
export type BannerStatus = "live" | "scheduled" | "draft" | "archived";

export type AdminBanner = {
  id: string;
  placement: BannerPlacement;
  sortOrder: number;
  eyebrow: string;
  title: string;
  subtitle: string;
  href: string;
  image: string;
  status: BannerStatus;
  publishAt: string;
  unpublishAt?: string;
};

export type ReviewTargetType = "product" | "service";
export type ReviewStatus = "pending" | "approved" | "hidden";

export type AdminReview = {
  id: string;
  targetType: ReviewTargetType;
  targetId: string;
  targetTitle: string;
  customerName: string;
  rating: number;
  title: string;
  body: string;
  createdAt: string;
  status: ReviewStatus;
  vendorReply?: string;
  flagged?: boolean;
};

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCouponValue(c: AdminCoupon) {
  if (c.type === "percent") return `${c.value}% off`;
  return `${formatINR(c.value)} off`;
}

export const SEED_COUPONS: AdminCoupon[] = [];

export const SEED_BANNERS: AdminBanner[] = [];

export const SEED_REVIEWS: AdminReview[] = [];

export const COUPON_STATUS_LABEL: Record<CouponStatus, string> = {
  active: "Active",
  scheduled: "Scheduled",
  expired: "Expired",
  disabled: "Disabled",
};

export const BANNER_STATUS_LABEL: Record<BannerStatus, string> = {
  live: "Live",
  scheduled: "Scheduled",
  draft: "Draft",
  archived: "Archived",
};

export const REVIEW_STATUS_LABEL: Record<ReviewStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  hidden: "Hidden",
};
