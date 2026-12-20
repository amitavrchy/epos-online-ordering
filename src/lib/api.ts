export const API_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api";

export interface MenuItem {
  id: string;
  name: string;
  description?: string;
  price: number;
  category: string;
  available?:boolean;
}

export const DEMO_MENU: MenuItem[] = [
  { id: "m1", name: "Margherita pizza", description: "Tomato, mozzarella, basil", price: 9.5, category: "Pizza" },
  { id: "m2", name: "Pepperoni pizza", description: "Tomato, mozzarella, pepperoni", price: 11, category: "Pizza" },
  { id: "m3", name: "Caesar salad", description: "Romaine, parmesan, croutons", price: 7.25, category: "Salads" },
  { id: "m4", name: "Chicken burger", description: "Grilled chicken, lettuce, mayo", price: 8.75, category: "Burgers" },
  { id: "m5", name: "Cola", price: 1.8, category: "Drinks" },
  { id: "m6", name: "Water", price: 1, category: "Drinks" },
];

export interface Store {
 id:string; title:string; logoUrl?:string;coverUrl?:string;gallery:string[];tagline?:string;darkTheme:boolean; description?:string; colour?:string; currency:string; deliveryFee:number; minimumOrder:number; radiusKm:number; servicePrice:number; deposit:number; menu:MenuItem[];
}
export async function fetchStore(id:string):Promise<Store|null>{
 if(!/^[a-f0-9-]{36}$/i.test(id))return null
 try{
   const res=await fetch(API_URL+'/v1/shop/'+id,{cache:'no-store'})
   return res.ok?await res.json() as Store:null
 }catch{return null}
}

export interface OnlineOrderPayload {
  storeId:string; kiosk?:boolean; tableId?:string; total:number; slot?:string; covers?:number;latitude?:number;longitude?:number;
  fulfilment: "collection" | "delivery" | "table" | "booking";
  customer: { name: string; phone: string; email?: string; address?: string };
  items: Array<{ productId: string; quantity: number }>;
  notes?: string;
}

export async function placeOrder(order: OnlineOrderPayload): Promise<{ ok: boolean; reference?: string; message?: string }> {
  try {
    const res = await fetch(API_URL+'/v1/shop/'+order.storeId+'/orders', {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order),
    });
    if(!res.ok)return {ok:false,message:(await res.json()).message||'Check the order and retry'};
    const body = (await res.json()) as { reference?: string; id?: string;status:string };
    return { ok: true, reference: body.status+' · '+(body.reference ?? body.id) };
  } catch {
    return { ok: false, message: "Could not reach the ordering service" };
  }
}
