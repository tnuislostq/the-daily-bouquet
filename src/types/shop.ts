export type CategorySlug =
  | "flowers"
  | "cakes"
  | "combos"
  | "plants"
  | "luxury"
  | "hampers";

export type OccasionSlug =
  | "birthday"
  | "anniversary"
  | "romance"
  | "congratulations"
  | "sympathy"
  | "housewarming";

export type DeliverySpeed = "same-day" | "midnight" | "express-2hr" | "standard";

export interface ProductVariant {
  id: string;
  label: string;
  spec: string;
  priceDelta: number;
}

export interface AddOnItem {
  id: string;
  name: string;
  price: number;
  category: string;
  description: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  city: string;
  rating: number;
  comment: string;
  createdAt: string;
  verified: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  subtitle: string;
  description: string;
  category: CategorySlug;
  occasions: OccasionSlug[];
  price: number;
  originalPrice?: number;
  image: string;
  gallery: string[];
  rating: number;
  reviewCount: number;
  badge?: string;
  deliveryTags: DeliverySpeed[];
  sameDayCutoff: string;
  stock: number;
  variants: ProductVariant[];
  careTips: string[];
  featured: boolean;
  reviews: ReviewItem[];
}

export interface DeliverySlot {
  id: string;
  label: string;
  window: string;
  fee: number;
  tag?: string;
}

export interface PincodeCheckResult {
  serviceable: boolean;
  pincode: string;
  city: string;
  state: string;
  expressAvailable: boolean;
  midnightAvailable: boolean;
  estimatedMinutes: number;
  slots: DeliverySlot[];
}

export type OrderStatus =
  | "confirmed"
  | "crafting"
  | "out_for_delivery"
  | "delivered";

export interface OrderItem {
  productId: string;
  slug: string;
  name: string;
  image: string;
  variantLabel: string;
  unitPrice: number;
  quantity: number;
  addOns: AddOnItem[];
}

export interface OrderStatusStep {
  status: OrderStatus;
  note: string;
  timestamp: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  recipientName: string;
  recipientPhone: string;
  address: string;
  city: string;
  pincode: string;
  deliveryDate: string;
  deliverySlot: string;
  giftMessage: string;
  cardTheme?: "linen" | "blush" | "charcoal";
  anonymousSurprise?: boolean;
  paymentMethod: "upi" | "card" | "cod";
  couponCode?: string;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  status: OrderStatus;
  statusHistory: OrderStatusStep[];
  items: OrderItem[];
  createdAt: string;
}
