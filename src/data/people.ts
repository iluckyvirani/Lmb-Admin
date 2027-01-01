/** People — customers & vendors/partners. Empty until real data hydrates from the API. */

export type UserStatus = "active" | "blocked";

export type AdminUser = {
  id: string;
  name: string;
  phone: string;
  email: string;
  joinDate: string;
  ordersCount: number;
  bookingsCount: number;
  status: UserStatus;
  address: {
    line1: string;
    city: string;
    state: string;
    pincode: string;
  };
  recentOrders: { id: string; total: number; status: string; date: string }[];
};

export type VendorStatus = "pending" | "approved" | "rejected" | "suspended";

export type AdminVendor = {
  id: string;
  name: string;
  slug: string;
  city: string;
  email: string;
  phone: string;
  bio: string;
  logo: string;
  verified: boolean;
  status: VendorStatus;
  productCount: number;
  serviceCount: number;
  rating: number;
  joinedAt: string;
  payoutPending: number;
  listings: { id: string; title: string; type: "product" | "service" }[];
};

export const SEED_USERS: AdminUser[] = [];

export const SEED_VENDORS: AdminVendor[] = [];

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
