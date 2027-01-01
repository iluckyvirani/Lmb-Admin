/** Money & logistics — payments, payouts, shipping. Empty until real data hydrates from the API. */

export type PaymentMethod = "UPI" | "Card" | "COD";
export type PaymentStatus =
  | "paid"
  | "pending"
  | "failed"
  | "refunded"
  | "partial_refund";

export type PaymentRefType = "order" | "booking";

export type AdminPayment = {
  id: string;
  createdAt: string;
  refType: PaymentRefType;
  refId: string;
  customerName: string;
  vendorName: string;
  method: PaymentMethod;
  amount: number;
  status: PaymentStatus;
  gatewayRef?: string;
  note?: string;
};

export type PayoutStatus = "scheduled" | "processing" | "paid" | "on_hold";

export type VendorPayout = {
  id: string;
  vendorId: string;
  vendorName: string;
  periodLabel: string;
  amount: number;
  ordersCount: number;
  status: PayoutStatus;
  scheduledFor: string;
};

export type CourierProvider = {
  id: string;
  name: string;
  code: string;
  kind: "rocket" | "surface" | "express";
  active: boolean;
  trackingPrefix: string;
  avgEtaDays: number;
  supportPhone: string;
};

export type ShippingZone = {
  id: string;
  name: string;
  pincodePrefixes: string[];
  etaMinDays: number;
  etaMaxDays: number;
  baseRate: number;
  freeAbove: number;
};

export type ShippingRateRow = {
  id: string;
  zoneId: string;
  zoneName: string;
  weightKgMax: number;
  rate: number;
  rocketSurcharge: number;
};

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const SEED_PAYMENTS: AdminPayment[] = [];

export const SEED_PAYOUTS: VendorPayout[] = [];

export const SEED_COURIERS: CourierProvider[] = [];

export const SEED_ZONES: ShippingZone[] = [];

export const SEED_RATES: ShippingRateRow[] = [];

export const PAYMENT_STATUS_LABEL: Record<PaymentStatus, string> = {
  paid: "Paid",
  pending: "Pending",
  failed: "Failed",
  refunded: "Refunded",
  partial_refund: "Partial refund",
};

export const PAYOUT_STATUS_LABEL: Record<PayoutStatus, string> = {
  scheduled: "Scheduled",
  processing: "Processing",
  paid: "Paid",
  on_hold: "On hold",
};
