import {
  Backpack,
  BookOpen,
  Cake,
  Candy,
  Car,
  CupSoda,
  Gamepad2,
  Palette,
  PenTool,
  Popcorn,
  Puzzle,
  Blocks,
  Heart,
  type LucideIcon,
} from "lucide-react";
import type { OrderStatus, Section } from "./types";

export const inr = (n: number) =>
  "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: n % 1 === 0 ? 0 : 2 });

export const discountPct = (price: number, mrp: number) =>
  mrp > price ? Math.round(((mrp - price) / mrp) * 100) : 0;

export const SECTIONS: Record<Section, { name: string; emoji: string; blurb: string; tint: string; ink: string }> = {
  stationery: {
    name: "Stationery",
    emoji: "📚",
    blurb: "Pens, notebooks, geometry boxes & craft — everything for school.",
    tint: "bg-[#EFF6FF]",
    ink: "text-[#1E3A8A]",
  },
  toys: {
    name: "Toys & Gifts",
    emoji: "🧸",
    blurb: "Teddies, puzzles, building blocks & cars that spark big smiles.",
    tint: "bg-[#FCE7F3]",
    ink: "text-[#831843]",
  },
  snacks: {
    name: "Snacks Corner",
    emoji: "🍿",
    blurb: "Lay's, Kurkure, chocolates, biscuits & juices — munchies delivered.",
    tint: "bg-[#FEF3C7]",
    ink: "text-[#78350F]",
  },
};

export const CATEGORY_VISUALS: Record<string, { icon: LucideIcon; bg: string }> = {
  "pens-pencils": { icon: PenTool, bg: "bg-blue-100 text-blue-700" },
  notebooks: { icon: BookOpen, bg: "bg-emerald-100 text-emerald-700" },
  "school-supplies": { icon: Backpack, bg: "bg-indigo-100 text-indigo-700" },
  "art-craft": { icon: Palette, bg: "bg-purple-100 text-purple-700" },
  "soft-toys": { icon: Heart, bg: "bg-pink-100 text-pink-700" },
  "games-puzzles": { icon: Puzzle, bg: "bg-fuchsia-100 text-fuchsia-700" },
  "building-blocks": { icon: Blocks, bg: "bg-red-100 text-red-700" },
  vehicles: { icon: Car, bg: "bg-sky-100 text-sky-700" },
  chips: { icon: Popcorn, bg: "bg-amber-100 text-amber-700" },
  chocolates: { icon: Cake, bg: "bg-orange-100 text-orange-800" },
  biscuits: { icon: Gamepad2, bg: "bg-yellow-100 text-yellow-800" },
  candies: { icon: Candy, bg: "bg-rose-100 text-rose-700" },
  beverages: { icon: CupSoda, bg: "bg-teal-100 text-teal-700" },
};

// Home row (matches the reference screenshot's 8 circular tiles)
export const HOME_CATEGORIES: { label: string; to: string; key: string }[] = [
  { label: "Pens & Pencils", to: "/products?category=pens-pencils", key: "pens-pencils" },
  { label: "Notebooks & Diaries", to: "/products?category=notebooks", key: "notebooks" },
  { label: "School Supplies", to: "/products?category=school-supplies", key: "school-supplies" },
  { label: "Craft Items", to: "/products?category=art-craft", key: "art-craft" },
  { label: "Toys & Gifts", to: "/products?section=toys", key: "soft-toys" },
  { label: "Chips & Namkeen", to: "/products?category=chips", key: "chips" },
  { label: "Chocolates", to: "/products?category=chocolates", key: "chocolates" },
  { label: "Juices & Drinks", to: "/products?category=beverages", key: "beverages" },
];

export const STATUS_STEPS: { status: OrderStatus; label: string; desc: string }[] = [
  { status: "placed", label: "Placed", desc: "Order confirmed & received" },
  { status: "packed", label: "Packed", desc: "Items inspected & packed with care" },
  { status: "shipped", label: "Shipped", desc: "Handed over to delivery partner" },
  { status: "out_for_delivery", label: "Out for Delivery", desc: "Arriving today at your address" },
  { status: "delivered", label: "Delivered", desc: "Delivered with happiness" },
];

export const STATUS_LABEL: Record<OrderStatus, string> = {
  pending_confirmation: "Awaiting confirmation",
  placed: "Placed",
  packed: "Packed",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export const STATUS_BADGE: Record<OrderStatus, string> = {
  pending_confirmation: "bg-amber-100 text-amber-800",
  placed: "bg-sky-100 text-sky-800",
  packed: "bg-indigo-100 text-indigo-800",
  shipped: "bg-amber-100 text-amber-800",
  out_for_delivery: "bg-orange-100 text-orange-800",
  delivered: "bg-emerald-100 text-emerald-800",
  cancelled: "bg-slate-200 text-slate-700",
};

export const FREE_DELIVERY_MIN = 499;
