import { randomInt } from "node:crypto";
import { initializeApp } from "firebase-admin/app";
import { FieldValue, getFirestore } from "firebase-admin/firestore";
import { HttpsError, onCall } from "firebase-functions/v2/https";
import { CATALOG, type CatalogProduct } from "./catalog.js";

initializeApp();

const db = getFirestore();
const REGION = "us-central1";
const FREE_DELIVERY_MIN = 499;
const DELIVERY_FEE = 40;
const MAX_LINE_QUANTITY = 50;

type Address = {
  full_name: string;
  phone: string;
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  pincode: string;
};
type PricedItem = {
  product_id: string;
  name: string;
  image: string;
  price: number;
  mrp: number;
  quantity: number;
};
type Quote = {
  items: PricedItem[];
  subtotal: number;
  mrp_total: number;
  delivery_fee: number;
  discount: number;
  total: number;
  coupon_applied: string | null;
  coupon_message: string | null;
};
type OrderDocument = Quote & {
  id: string;
  order_number: string;
  user_id: string;
  customer_email: string;
  address: Address;
  payment_method: "cod" | "upi";
  coupon: string | null;
  status: "placed" | "packed" | "shipped" | "out_for_delivery" | "delivered" | "cancelled";
  status_history: { status: string; at: string }[];
  created_at: string;
  userId: string;
};

function assertRecord(value: unknown): asserts value is Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    throw new HttpsError("invalid-argument", "The request body is invalid.");
  }
}

function validateItems(value: unknown): { product_id: string; quantity: number }[] {
  if (!Array.isArray(value) || value.length < 1 || value.length > 50) {
    throw new HttpsError("invalid-argument", "Add between 1 and 50 products to your order.");
  }

  const quantities = new Map<string, number>();
  for (const item of value) {
    assertRecord(item);
    const id = item.product_id;
    const quantity = item.quantity;
    if (typeof id !== "string" || !CATALOG.has(id)) {
      throw new HttpsError("not-found", "One of the products in your cart is no longer available.");
    }
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_LINE_QUANTITY) {
      throw new HttpsError("invalid-argument", "Product quantities must be between 1 and 50.");
    }
    const combined = (quantities.get(id) ?? 0) + quantity;
    if (combined > MAX_LINE_QUANTITY) {
      throw new HttpsError("invalid-argument", "A product quantity cannot exceed 50.");
    }
    quantities.set(id, combined);
  }
  return [...quantities].map(([product_id, quantity]) => ({ product_id, quantity }));
}

function validateAddress(value: unknown): Address {
  assertRecord(value);
  const { full_name, phone, line1, line2, city, state, pincode } = value;
  if (
    typeof full_name !== "string" ||
    typeof phone !== "string" ||
    typeof line1 !== "string" ||
    (line2 !== null && typeof line2 !== "string") ||
    typeof city !== "string" ||
    typeof state !== "string" ||
    typeof pincode !== "string"
  ) {
    throw new HttpsError("invalid-argument", "Enter all required delivery details.");
  }
  const address: Address = { full_name, phone, line1, line2, city, state, pincode };
  if (address.full_name.trim().length < 2) throw new HttpsError("invalid-argument", "Enter the recipient's full name.");
  if (!/^\d{10,15}$/.test(address.phone)) throw new HttpsError("invalid-argument", "Enter a valid phone number.");
  if (address.line1.trim().length < 3) throw new HttpsError("invalid-argument", "Enter a complete delivery address.");
  if (address.city.trim().length < 2 || address.state.trim().length < 2) {
    throw new HttpsError("invalid-argument", "Enter a valid city and state.");
  }
  if (!/^\d{6}$/.test(address.pincode)) throw new HttpsError("invalid-argument", "Enter a valid 6-digit pincode.");
  return { ...address, full_name: address.full_name.trim(), line2: address.line2?.trim() || null };
}

function validatePaymentMethod(value: unknown): "cod" | "upi" {
  if (value !== "cod" && value !== "upi") {
    throw new HttpsError("invalid-argument", "Choose Cash on Delivery or UPI on Delivery.");
  }
  return value;
}

function priceCart(items: { product_id: string; quantity: number }[]): Quote {
  const pricedItems: PricedItem[] = items.map(({ product_id, quantity }) => {
    const product: CatalogProduct | undefined = CATALOG.get(product_id);
    if (!product) throw new HttpsError("not-found", "One of the products in your cart is no longer available.");
    if (quantity > product.stock) {
      throw new HttpsError("failed-precondition", `${product.name} does not have enough stock.`);
    }
    return {
      product_id: product.id,
      name: product.name,
      image: product.image,
      price: product.price,
      mrp: product.mrp,
      quantity,
    };
  });

  const subtotal = pricedItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const mrpTotal = pricedItems.reduce((sum, item) => sum + item.mrp * item.quantity, 0);
  const deliveryFee = subtotal >= FREE_DELIVERY_MIN ? 0 : DELIVERY_FEE;
  return {
    items: pricedItems,
    subtotal,
    mrp_total: mrpTotal,
    delivery_fee: deliveryFee,
    discount: 0,
    total: Math.round((subtotal + deliveryFee) * 100) / 100,
    coupon_applied: null,
    coupon_message: null,
  };
}

function requireUser(request: { auth?: { uid: string; token: Record<string, unknown> } | null }) {
  if (!request.auth) throw new HttpsError("unauthenticated", "Sign in to continue.");
  return request.auth;
}

export const getCartQuote = onCall({ region: REGION, maxInstances: 20 }, (request) => {
  assertRecord(request.data);
  const items = validateItems(request.data.items);
  return priceCart(items);
});

export const createOrder = onCall({ region: REGION, maxInstances: 10 }, async (request) => {
  const user = requireUser(request);
  assertRecord(request.data);
  const items = validateItems(request.data.items);
  const quote = priceCart(items);
  const address = validateAddress(request.data.address);
  const paymentMethod = validatePaymentMethod(request.data.payment_method);
  const userRef = db.collection("users").doc(user.uid);
  const inventoryRefs = items.map(({ product_id }) => db.collection("inventory").doc(product_id));
  const now = new Date().toISOString();
  const authName = typeof user.token.name === "string" ? user.token.name : user.token.email;
  const orderBase = {
    ...quote,
    user_id: user.uid,
    customer_email: typeof user.token.email === "string" ? user.token.email : "",
    address,
    payment_method: paymentMethod,
    coupon: quote.coupon_applied,
    status: "placed" as const,
    status_history: [{ status: "placed", at: now }],
    created_at: now,
  };

  for (let attempt = 0; attempt < 4; attempt++) {
    const orderNumber = `SHA-${randomInt(100000, 1_000_000)}`;
    const userOrderRef = userRef.collection("orders").doc(orderNumber);
    const order: OrderDocument = { ...orderBase, id: orderNumber, order_number: orderNumber, userId: user.uid };

    try {
      await db.runTransaction(async (transaction) => {
        const [existingOrder, profile, ...inventory] = await transaction.getAll(userOrderRef, userRef, ...inventoryRefs);
        if (existingOrder.exists) throw new HttpsError("already-exists", "Please try placing the order again.");

        for (const [index, item] of items.entries()) {
          const product = CATALOG.get(item.product_id)!;
          const inventoryData = inventory[index].data();
          const stock = inventoryData?.stock ?? product.stock;
          if (!Number.isInteger(stock) || stock < item.quantity) {
            throw new HttpsError("failed-precondition", `${product.name} does not have enough stock.`);
          }
          transaction.set(inventoryRefs[index], {
            stock: stock - item.quantity,
            updated_at: now,
          });
        }

        transaction.create(userOrderRef, order);
        transaction.set(userRef, {
          user_id: user.uid,
          email: order.customer_email,
          name: profile.get("name") ?? authName ?? "Shopper",
          phone: address.phone,
          role: profile.get("role") ?? "customer",
          shipping_address: address,
          order_count: FieldValue.increment(1),
          last_order_at: now,
          updated_at: now,
          ...(!profile.exists ? { created_at: now } : {}),
        }, { merge: true });
      });
      return order;
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      if (attempt === 3) {
        console.error("Could not save an order to Firestore.", error);
        throw new HttpsError("internal", "Your order could not be saved. Please try again.");
      }
    }
  }

  throw new HttpsError("internal", "Your order could not be saved. Please try again.");
});

export const cancelOrder = onCall({ region: REGION, maxInstances: 10 }, async (request) => {
  const user = requireUser(request);
  assertRecord(request.data);
  if (typeof request.data.order_number !== "string") {
    throw new HttpsError("invalid-argument", "The order number is required.");
  }
  const orderNumber = request.data.order_number.trim().toUpperCase().replace(/^#/, "");
  const orderRef = db.collection("users").doc(user.uid).collection("orders").doc(orderNumber);
  const orderSnapshot = await orderRef.get();

  if (!orderSnapshot.exists) {
    throw new HttpsError("not-found", "Order not found in your account.");
  }
  const order = orderSnapshot.data() as OrderDocument;
  if (!["placed", "packed"].includes(order.status)) {
    throw new HttpsError("failed-precondition", "This order can no longer be cancelled.");
  }

  const inventoryRefs = order.items.map((item) => db.collection("inventory").doc(item.product_id));
  const now = new Date().toISOString();
  const cancelled = {
    status: "cancelled" as const,
    status_history: [...order.status_history, { status: "cancelled", at: now }],
  };

  await db.runTransaction(async (transaction) => {
    const [current, ...inventory] = await transaction.getAll(orderRef, ...inventoryRefs);
    if (!current.exists) {
      throw new HttpsError("not-found", "Order not found in your account.");
    }
    if (!["placed", "packed"].includes(current.get("status"))) {
      throw new HttpsError("failed-precondition", "This order can no longer be cancelled.");
    }
    for (const [index, item] of order.items.entries()) {
      const currentStock = inventory[index].get("stock");
      const originalStock = CATALOG.get(item.product_id)?.stock ?? 0;
      transaction.set(inventoryRefs[index], {
        stock: Math.min(originalStock, (typeof currentStock === "number" ? currentStock : 0) + item.quantity),
        updated_at: now,
      });
    }
    transaction.update(orderRef, cancelled);
  });

  return { ...order, ...cancelled };
});
