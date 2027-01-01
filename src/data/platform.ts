/** Platform mock — settings, notifications, support, reports, admins */

export type StoreSettings = {
  storeName: string;
  tagline: string;
  supportEmail: string;
  supportPhone: string;
  whatsapp: string;
  gstin: string;
  taxPercent: number;
  codEnabled: boolean;
  codMaxAmount: number;
  otpDemoMode: boolean;
  otpFixedCode: string;
  defaultDeliveryDaysMin: number;
  defaultDeliveryDaysMax: number;
  metroPincodePrefixes: string;
  /** Global marketplace commission on product subtotal (%) */
  productCommissionPercent: number;
};

export type NotifChannel = "email" | "whatsapp" | "in_app";

export type NotifTemplate = {
  id: string;
  key: string;
  name: string;
  subject: string;
  body: string;
  channels: Record<NotifChannel, boolean>;
  lastSentAt?: string;
  sentCount: number;
};

export type NotifLog = {
  id: string;
  templateId: string;
  templateName: string;
  channel: NotifChannel;
  to: string;
  refId: string;
  status: "sent" | "failed" | "queued";
  at: string;
};

export type TicketStatus = "open" | "pending" | "resolved" | "closed";
export type TicketPriority = "low" | "medium" | "high";

export type SupportTicket = {
  id: string;
  subject: string;
  customerName: string;
  customerPhone: string;
  status: TicketStatus;
  priority: TicketPriority;
  assignee?: string;
  linkedOrderId?: string;
  linkedBookingId?: string;
  createdAt: string;
  updatedAt: string;
  message: string;
  channel: "email" | "whatsapp" | "in_app";
};

export type AdminRole = "super_admin" | "ops" | "support" | "finance";

export type StaffAdmin = {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  active: boolean;
  lastActiveAt: string;
};

export type SalesByCategory = {
  category: string;
  revenue: number;
  orders: number;
};

export type TopVendorRow = {
  vendorName: string;
  revenue: number;
  orders: number;
  rating: number;
};

export type BookingConversion = {
  enquiries: number;
  confirmed: number;
  completed: number;
  cancelled: number;
  conversionRate: number;
};

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export const SEED_SETTINGS: StoreSettings = {
  storeName: "Luxury Wedding",
  tagline: "Premium bar equipment & event services",
  supportEmail: "care@lmb.demo",
  supportPhone: "9582810267",
  whatsapp: "919582810267",
  gstin: "07AABCL1234A1Z5",
  taxPercent: 18,
  codEnabled: true,
  codMaxAmount: 15000,
  otpDemoMode: true,
  otpFixedCode: "123456",
  defaultDeliveryDaysMin: 2,
  defaultDeliveryDaysMax: 5,
  metroPincodePrefixes: "11,12,40,56,50",
  productCommissionPercent: 10,
};

/** Message template library — no backend yet, so these are starting definitions with no fabricated send history. */
export const SEED_TEMPLATES: NotifTemplate[] = [
  {
    id: "nt1",
    key: "order_placed",
    name: "Order placed",
    subject: "Your Luxury Wedding order {{order_id}} is confirmed",
    body: "Hi {{name}}, we received your order {{order_id}} for {{total}}. Track it anytime in My Orders.",
    channels: { email: true, whatsapp: true, in_app: true },
    sentCount: 0,
  },
  {
    id: "nt2",
    key: "order_shipped",
    name: "Order shipped",
    subject: "Shipped via {{courier}} — {{tracking_id}}",
    body: "Good news {{name}} — {{order_id}} is on the way. ETA {{eta}}.",
    channels: { email: true, whatsapp: true, in_app: true },
    sentCount: 0,
  },
  {
    id: "nt3",
    key: "booking_enquiry",
    name: "Booking enquiry received",
    subject: "We got your {{service}} enquiry",
    body: "Thanks {{name}}. Our partner will review {{service}} for {{event_date}}. Ref {{booking_id}}.",
    channels: { email: true, whatsapp: true, in_app: false },
    sentCount: 0,
  },
  {
    id: "nt4",
    key: "booking_confirmed",
    name: "Booking confirmed",
    subject: "Confirmed — {{service}} on {{event_date}}",
    body: "{{partner}} is confirmed for your event. Guests: {{guests}}. Ref {{booking_id}}.",
    channels: { email: true, whatsapp: true, in_app: true },
    sentCount: 0,
  },
  {
    id: "nt5",
    key: "out_for_delivery",
    name: "Out for delivery",
    subject: "{{order_id}} is out for delivery",
    body: "Your package is with the rider. Keep phone handy for OTP / delivery call.",
    channels: { email: false, whatsapp: true, in_app: true },
    sentCount: 0,
  },
];

export const SEED_NOTIF_LOG: NotifLog[] = [];

export const SEED_TICKETS: SupportTicket[] = [];

/** Falls back to whatever /admin/staff (admin_users) returns once hydrated. */
export const SEED_STAFF: StaffAdmin[] = [];

export const ROLE_LABEL: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  ops: "Ops",
  support: "Support",
  finance: "Finance",
};

export const ROLE_PERMISSIONS: Record<AdminRole, string[]> = {
  super_admin: [
    "Full access",
    "Manage staff & roles",
    "Settings & payouts",
    "Catalog, orders, bookings",
  ],
  ops: [
    "Orders & shipments",
    "Bookings confirm",
    "Catalog publish",
    "Shipping / Rocket",
  ],
  support: [
    "Support tickets",
    "Users view / block",
    "Reviews moderate",
    "Order notes",
  ],
  finance: [
    "Payments & refunds",
    "Vendor payouts",
    "Reports export",
    "COD reconciliation",
  ],
};

/** No reports backend yet — starts empty rather than showing fabricated numbers. */
export const SALES_BY_CATEGORY: SalesByCategory[] = [];

export const TOP_VENDORS: TopVendorRow[] = [];

export const BOOKING_CONVERSION: BookingConversion = {
  enquiries: 0,
  confirmed: 0,
  completed: 0,
  cancelled: 0,
  conversionRate: 0,
};

export const TICKET_STATUS_LABEL: Record<TicketStatus, string> = {
  open: "Open",
  pending: "Pending",
  resolved: "Resolved",
  closed: "Closed",
};
