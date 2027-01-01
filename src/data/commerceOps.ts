/** Commerce ops — product orders & service bookings. Empty until real data hydrates from the API. */

export type ShipmentStatus =
  | "ordered"
  | "packed"
  | "shipped"
  | "out_for_delivery"
  | "delivered"
  | "cancelled";

export type TimelineStep = {
  status: ShipmentStatus;
  label: string;
  at: string;
  done: boolean;
};

export type OrderLine = {
  id: string;
  title: string;
  qty: number;
  unitPrice: number;
};

export type PaymentMethod = "UPI" | "Card" | "COD";

export type AdminOrder = {
  id: string;
  createdAt: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  vendorId: string;
  vendorName: string;
  status: ShipmentStatus;
  statusLabel: string;
  trackingId: string;
  courier: string;
  expectedDelivery: string;
  paymentMethod: PaymentMethod;
  paymentStatus: "paid" | "pending" | "cod";
  subtotal: number;
  shipping: number;
  total: number;
  address: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  lines: OrderLine[];
  timeline: TimelineStep[];
  note?: string;
  /** API shipment row id (for advance/tracking) */
  shipmentId?: string;
};

export type BookingStatus =
  | "pending"
  | "info_requested"
  | "confirmed"
  | "completed"
  | "cancelled";

export type AdminBooking = {
  id: string;
  createdAt: string;
  serviceId: string;
  serviceTitle: string;
  /** Catalog brand on website — always Luxury Wedding for services */
  partnerId: string;
  partnerName: string;
  /** Fulfillment: "lmb" or verified service partner id */
  assignedTo: "lmb" | string;
  assignedName: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  eventDate: string;
  guests: number;
  city: string;
  venue?: string;
  amount: number;
  status: BookingStatus;
  message: string;
  adminNote?: string;
};

export const PRODUCT_TIMELINE_TEMPLATE: {
  status: ShipmentStatus;
  label: string;
}[] = [
  { status: "ordered", label: "Ordered" },
  { status: "packed", label: "Packed" },
  { status: "shipped", label: "Shipped" },
  { status: "out_for_delivery", label: "Out for delivery" },
  { status: "delivered", label: "Delivered" },
];

export const SHIPMENT_BOARD_COLUMNS: {
  status: ShipmentStatus;
  label: string;
}[] = [
  { status: "ordered", label: "To pack" },
  { status: "packed", label: "Packed" },
  { status: "shipped", label: "Shipped" },
  { status: "out_for_delivery", label: "Out for delivery" },
];

export function statusLabelFor(status: ShipmentStatus): string {
  if (status === "cancelled") return "Cancelled";
  return (
    PRODUCT_TIMELINE_TEMPLATE.find((t) => t.status === status)?.label ?? status
  );
}

export function buildTimeline(
  current: ShipmentStatus,
  createdAt: string,
  stamps?: Partial<Record<ShipmentStatus, string>>,
): TimelineStep[] {
  if (current === "cancelled") {
    return [
      {
        status: "ordered",
        label: "Ordered",
        at: createdAt,
        done: true,
      },
      {
        status: "cancelled",
        label: "Cancelled",
        at: stamps?.cancelled ?? createdAt,
        done: true,
      },
    ];
  }
  const order = PRODUCT_TIMELINE_TEMPLATE.map((t) => t.status);
  const idx = order.indexOf(current);
  return PRODUCT_TIMELINE_TEMPLATE.map((t, i) => ({
    status: t.status,
    label: t.label,
    at: i <= idx ? (stamps?.[t.status] ?? (i === 0 ? createdAt : "")) : "",
    done: i <= idx,
  }));
}

export function formatINR(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatPhone(phone: string) {
  const d = phone.replace(/\D/g, "");
  if (d.length === 10) return `+91 ${d.slice(0, 5)} ${d.slice(5)}`;
  return phone;
}

export const SEED_ORDERS: AdminOrder[] = [];

export const SEED_BOOKINGS: AdminBooking[] = [];

export const BOOKING_STATUS_LABEL: Record<BookingStatus, string> = {
  pending: "Pending",
  info_requested: "Info requested",
  confirmed: "Confirmed",
  completed: "Completed",
  cancelled: "Cancelled",
};
