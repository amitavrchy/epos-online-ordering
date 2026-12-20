import {Feedback} from '@/components/Feedback'
import {Payment} from '@/components/Payment'
import { fetchStore } from "@/lib/api";
import { OrderingApp } from "@/components/OrderingApp";

export default async function Home({searchParams}:{searchParams:Promise<{shop?:string;table?:string;pay?:string;kiosk?:string;review?:string}>}) {
  const {shop,table,pay,kiosk,review}=await searchParams
  if(review)return <Feedback token={review}/>
  if(pay)return <Payment id={pay}/>
  const store=await fetchStore(shop??process.env.STORE_ID??'')
  if(!store)return <main className="page"><h1>Order online</h1><p>Open the store link or scan a table code supplied by the venue.</p></main>
  return <OrderingApp key={store.id} store={store} table={table} kiosk={kiosk==="1"&&!table}/>;
}
