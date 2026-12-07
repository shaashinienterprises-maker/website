import { collection, doc, getDoc, getDocs, orderBy, query, setDoc, updateDoc } from "firebase/firestore";
import { auth, db } from "./firebase";
import type { Address, Order, OrderCreate, OrderItem, Product, Quote } from "./types";

export type FirebaseOrderInput = Omit<OrderCreate, "items"> & { items: OrderItem[] };

export function createOrderNumber(): string {
  return `SHA-${crypto.randomUUID().replace(/-/g, "").toUpperCase()}`;
}

export function getOrderQuote(items: OrderItem[]): Quote {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const mrpTotal = items.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const deliveryFee = subtotal >= 499 ? 0 : 40;
  return {
    items,
    subtotal,
    mrp_total: mrpTotal,
    delivery_fee: deliveryFee,
    discount: 0,
    total: subtotal + deliveryFee,
    coupon_applied: null,
    coupon_message: null,
  };
}

export async function placeFirebaseOrder(body: FirebaseOrderInput, orderNumber = createOrderNumber()): Promise<Order> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in before placing your order.");

  const orderRef = doc(db, "users", user.uid, "orders", orderNumber);
  const createdAt = new Date().toISOString();
  const quote = getOrderQuote(body.items);
  const order: Order = {
    id: orderNumber,
    order_number: orderNumber,
    user_id: user.uid,
    customer_email: user.email ?? "",
    items: quote.items,
    address: body.address,
    payment_method: body.payment_method,
    subtotal: quote.subtotal,
    mrp_total: quote.mrp_total,
    delivery_fee: quote.delivery_fee,
    discount: 0,
    total: quote.total,
    coupon: null,
    status: "pending_confirmation",
    status_history: [{ status: "pending_confirmation", at: createdAt }],
    created_at: createdAt,
  };

  await setDoc(orderRef, order);
  return order;
}

export async function cancelFirebaseOrder(orderNumber: string): Promise<Order> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in to cancel an order.");

  const orderRef = doc(db, "users", user.uid, "orders", orderNumber);
  const snapshot = await getDoc(orderRef);
  if (!snapshot.exists()) throw new Error("Order not found in your account.");

  const order = snapshot.data() as Order;
  if (order.status !== "pending_confirmation") {
    throw new Error("Only orders awaiting confirmation can be cancelled.");
  }

  await updateDoc(orderRef, { status: "cancelled" });
  return { ...order, status: "cancelled" };
}

export async function getMyFirebaseOrders(): Promise<Order[]> {
  const user = auth.currentUser;
  if (!user) throw new Error("Please sign in to view your orders.");

  const orders = collection(db, "users", user.uid, "orders");
  const snapshot = await getDocs(query(orders, orderBy("created_at", "desc")));
  return snapshot.docs.map((order) => order.data() as Order);
}

export function orderItemToCartProduct(item: Order["items"][number]): Pick<Product, "id" | "name" | "image" | "price" | "mrp" | "stock"> {
  return {
    id: item.product_id,
    name: item.name,
    image: item.image,
    price: item.price,
    mrp: item.mrp,
    stock: 50,
  };
}

export function addressForProfile(address: Address): Address {
  return { ...address, line2: address.line2 || null };
}
