export type UserRole = "customer" | "owner" | "admin";
export type OwnerStatus = "none" | "pending" | "approved" | "rejected";
export type ListingCondition = "new" | "like-new" | "used" | "refurbished";
export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active"
  | "removed";
export type OrderStatus =
  | "pending"
  | "confirmed"
  | "shipped"
  | "delivered"
  | "cancelled"
  | "refunded";
export type PaymentStatus = "unpaid" | "paid" | "failed" | "refunded";

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  profileImage: string;
  image?: string;
  phone: string;
  address: string;
  role: UserRole;
  ownerStatus: OwnerStatus;
  businessName?: string;
  businessDescription?: string;
  isBanned: boolean;
  status: string;
  wishlist?: string[];
  listingCount?: number;
  salesCount?: number;
  salesRevenue?: number;
  createdAt?: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  image: string;
  isActive: boolean;
  listingCount?: number;
  createdAt?: string;
}

export interface ListingOwner {
  id?: string;
  name: string;
  email?: string;
  profileImage?: string;
  businessName?: string;
  ownerStatus?: OwnerStatus;
}

export interface Listing {
  id: string;
  title: string;
  description: string;
  images: string[];
  primaryImage?: string;
  price: number;
  categoryId: string;
  categoryName: string;
  category?: Category | null;
  condition: ListingCondition;
  location: string;
  ownerId: string;
  owner?: ListingOwner | null;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  rating?: number;
  reviewCount?: number;
  salesCount?: number;
  salesRevenue?: number;
  createdAt: string;
  updatedAt?: string;
}

export interface Review {
  id: string;
  orderId: string;
  reviewerId: string;
  reviewer?: { name: string; profileImage?: string };
  ownerId: string;
  listingId: string;
  listingTitle?: string;
  listing?: { id: string; title: string; image?: string } | null;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Order {
  id: string;
  customerId: string;
  ownerId: string;
  listingId: string;
  listingTitle: string;
  listingImage: string;
  listing?: Listing | null;
  customer?: ListingOwner | null;
  owner?: ListingOwner | null;
  amount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  shippingAddress: string;
  contactNumber?: string;
  notes?: string;
  review?: Review | null;
  paidAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface PaymentRecord {
  id: string;
  orderId: string;
  customerId?: string;
  ownerId?: string;
  customer?: ListingOwner | null;
  owner?: ListingOwner | null;
  stripeSessionId?: string | null;
  transactionId: string | null;
  amount: number;
  currency?: string;
  method: string;
  status: string;
  createdAt: string;
  paidAt?: string;
}

export interface OwnerApplication {
  id: string;
  customerId: string;
  customer?: ListingOwner | null;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: "pending" | "approved" | "rejected";
  reviewedBy?: string | null;
  reviewedAt?: string | null;
  rejectionReason?: string;
  createdAt: string;
}

export interface NotificationItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: "info" | "success" | "warning" | "error";
  link?: string;
  isRead: boolean;
  createdAt: string;
}

export interface WishlistEntry {
  id: string;
  listingId: string;
  createdAt: string;
  listing: Listing;
}
