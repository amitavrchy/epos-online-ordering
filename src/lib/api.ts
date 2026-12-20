export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
}

export const DEMO_MENU: MenuItem[] = [
  { id: "m1", name: "Margherita pizza", description: "Tomato, mozzarella, basil", price: 9.5, category: "Pizza" },
  { id: "m2", name: "Pepperoni pizza", description: "Tomato, mozzarella, pepperoni", price: 11, category: "Pizza" },
  { id: "m3", name: "Caesar salad", description: "Romaine, parmesan, croutons", price: 7.25, category: "Salads" },
  { id: "m4", name: "Chicken burger", description: "Grilled chicken, lettuce, mayo", price: 8.75, category: "Burgers" },
  { id: "m5", name: "Cola", price: 1.8, category: "Drinks" },
  { id: "m6", name: "Water", price: 1, category: "Drinks" },
];

/** Loads the menu from epos-backend; falls back to demo data while the API has no data. */
export async function fetchMenu(): Promise<MenuItem[]> {
  try {
    const res = await fetch(API_URL + "/products", { cache: "no-store" });
    if (!res.ok) return DEMO_MENU;
    const items = (await res.json()) as Array<Partial<MenuItem>>;
    if (!Array.isArray(items) || items.length === 0) return DEMO_MENU;
    return items.map((i, idx) => ({
      id: String(i.id ?? idx),
      name: i.name ?? "Item",
      description: i.description,
      price: Number(i.price ?? 0),
      category: i.category ?? "Menu",
    }));
  } catch {
    return DEMO_MENU;
  }
}

export interface OnlineOrderPayload {
  fulfilment: "collection" | "delivery";
  customer: { name: string; phone: string; email?: string; address?: string };
  items: Array<{ productId: string; quantity: number }>;
  notes?: string;
}

export async function placeOrder(order: OnlineOrderPayload): Promise<{ ok: boolean; reference?: string; message?: string }> {
  try {
    const res = await fetch(API_URL + "/orders/online", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    if (!res.ok) return { ok: false, message: "The ordering service returned " + res.status };
    const body = (await res.json()) as { reference?: string; id?: string };
    return { ok: true, reference: body.reference ?? body.id };
  } catch {
    return { ok: false, message: "Could not reach the ordering service" };
  }
}
