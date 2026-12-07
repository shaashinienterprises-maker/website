import type { Address } from "./types";

const DELIVERY_DETAILS_KEY = "shaashini-delivery-details";

export const EMPTY_ADDRESS: Address = {
  full_name: "",
  phone: "",
  line1: "",
  line2: "",
  city: "",
  state: "",
  pincode: "",
};

export function loadDeliveryDetails(): Address {
  const saved = sessionStorage.getItem(DELIVERY_DETAILS_KEY);
  if (!saved) return EMPTY_ADDRESS;

  try {
    return { ...EMPTY_ADDRESS, ...(JSON.parse(saved) as Partial<Address>) };
  } catch (error) {
    console.error("Could not read saved delivery details:", error);
    sessionStorage.removeItem(DELIVERY_DETAILS_KEY);
    return EMPTY_ADDRESS;
  }
}

export function saveDeliveryDetails(address: Address): void {
  sessionStorage.setItem(DELIVERY_DETAILS_KEY, JSON.stringify(address));
}

export function clearDeliveryDetails(): void {
  sessionStorage.removeItem(DELIVERY_DETAILS_KEY);
}
