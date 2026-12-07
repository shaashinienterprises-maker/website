// Hand-written mirrors of the backend Pydantic models (backend/models/*.py). Keep in sync.

export type Role = "customer" | "admin";
export type Section = "stationery" | "toys" | "snacks";
export type OrderStatus = "pending_confirmation" | "placed" | "packed" | "shipped" | "out_for_delivery" | "delivered" | "cancelled";
export type PaymentMethod = "cod" | "upi";

// models/user.py
export interface UserOut {
  user_id: string;
  email: string;
  name: string;
  picture: string | null;
  phone: string | null;
  role: Role;
}
export interface SignupIn {
  name: string;
  email: string;
  password: string;
  phone?: string | null;
}
export interface LoginIn {
  email: string;
  password: string;
}

// models/product.py
export interface ProductIn {
  name: string;
  section: Section;
  category: string;
  brand: string;
  price: number;
  mrp: number;
  image: string;
  images: string[];
  stock: number;
  description: string;
  highlights: string[];
  tags: string[];
  rating: number;
  reviews_count: number;
}
export interface Product extends ProductIn {
  id: string;
  created_at: string;
}
export interface ProductList {
  items: Product[];
  total: number;
}
export interface CategoryMeta {
  id: string;
  name: string;
  section: Section;
}
export interface BrandMeta {
  name: string;
  section: Section;
}
export interface CatalogMeta {
  categories: CategoryMeta[];
  brands: BrandMeta[];
  max_price: number;
}

// models/order.py
export interface CartItemIn {
  product_id: string;
  quantity: number;
}
export interface OrderItem {
  product_id: string;
  name: string;
  image: string;
  price: number;
  mrp: number;
  quantity: number;
}
export interface Address {
  full_name: string;
  phone: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  pincode: string;
}
export interface QuoteIn {
  items: CartItemIn[];
  coupon?: string | null;
}
export interface Quote {
  items: OrderItem[];
  subtotal: number;
  mrp_total: number;
  delivery_fee: number;
  discount: number;
  total: number;
  coupon_applied: string | null;
  coupon_message: string | null;
}
export interface OrderCreate extends QuoteIn {
  address: Address;
  payment_method: PaymentMethod;
}
export interface StatusEvent {
  status: OrderStatus;
  at: string;
}
export interface Order {
  id: string;
  order_number: string;
  user_id: string;
  customer_email: string;
  items: OrderItem[];
  address: Address;
  payment_method: PaymentMethod;
  subtotal: number;
  mrp_total: number;
  delivery_fee: number;
  discount: number;
  total: number;
  coupon: string | null;
  status: OrderStatus;
  status_history: StatusEvent[];
  created_at: string;
}
export interface StatusUpdate {
  status: OrderStatus;
}
export interface AdminStats {
  products: number;
  orders: number;
  revenue: number;
  pending: number;
  low_stock: number;
}
