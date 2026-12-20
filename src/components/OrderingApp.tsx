"use client";

import { useMemo, useState } from "react";
import { placeOrder, type Store } from "@/lib/api";

type Fulfilment = "collection" | "delivery"|"table"|"booking";

export function OrderingApp({store,table,kiosk}:{store:Store;table?:string;kiosk:boolean}) {
  const menu=store.menu
  const [slot,setSlot]=useState('')
  const [covers,setCovers]=useState(1)
  const [busy,setBusy]=useState(false)
  const [cart, setCart] = useState<Record<string, number>>({});
  const [fulfilment, setFulfilment] = useState<Fulfilment>(table?"table":"collection");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [result, setResult] = useState<string>("");

  const categories = useMemo(() => [...new Set(menu.map((m) => m.category))], [menu]);
  const lines = menu.filter((m) => cart[m.id]).map((m) => ({ ...m, quantity: cart[m.id] }));
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const deliveryFee = fulfilment === "delivery" && lines.length ? store.deliveryFee : 0;

  const change = (id: string, delta: number) =>
    setCart((c) => {
      const q = Math.max(0, (c[id] ?? 0) + delta);
      const next = { ...c, [id]: q };
      if (q === 0) delete next[id];
      return next;
    });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if(busy)return
    if (fulfilment!=='booking'&&!lines.length) return setResult("Add items to your basket first.");
    setBusy(true)
    let coords:GeolocationCoordinates|undefined
    if(fulfilment==='delivery'){
      try{coords=await new Promise<GeolocationCoordinates>((resolve,reject)=>navigator.geolocation.getCurrentPosition(p=>resolve(p.coords),reject,{timeout:10000}))}
      catch{setBusy(false);return setResult('Allow location access at the delivery address to check the delivery radius.')}
    }
    const res = await placeOrder({
      storeId:store.id,tableId:table,kiosk,slot:slot?new Date(slot).toISOString():undefined,covers,total:Math.round((subtotal+deliveryFee)*100),latitude:coords?.latitude,longitude:coords?.longitude,
      fulfilment,
      customer: { name:kiosk?'Kiosk':name, phone, address: fulfilment === "delivery" ? address : undefined },
      items: lines.map((l) => ({ productId: l.id, quantity: l.quantity })),
    });
    setBusy(false)
    if(res.ok){setCart({});setSlot('')}
    setResult(res.ok ? "Request received" + (res.reference ? " - reference " + res.reference : "") : res.message ?? "Order failed");
  };

  return (
    <div className={'page'+(store.darkTheme?' dark':'')+(kiosk?' kiosk':'')}>
      <header className="hero" style={{backgroundColor:store.colour,backgroundSize:'cover',backgroundImage:store.coverUrl?'linear-gradient(#0007,#0007),url("'+store.coverUrl+'")':undefined}}>
        {store.logoUrl&&<div role="img" aria-label="Store logo" style={{width:88,height:88,background:'url("'+store.logoUrl+'") center/contain no-repeat'}}/>}
        {store.tagline&&<strong>{store.tagline}</strong>}
        <h1>{store.title}</h1>
        <p>{store.description}</p><p>Prices in {store.currency} · Pay at the venue or on delivery</p>
      </header>
      <main className="layout">
        <section>
          {fulfilment==='booking'&&store.gallery.map((src,i)=><div key={i} style={{height:160,marginBottom:12,background:'url("'+src+'") center/cover'}}/>)}
          {categories.map((c) => (
            <div key={c} className="category">
              <h2>{c}</h2>
              <div className="items">
                {menu.filter((m) => m.category === c).map((m) => (
                  <article key={m.id} className="item">
                    <div>
                      <h3>{m.name}</h3>
                      {m.description && <p>{m.description}</p>}
                      <strong>{m.price.toFixed(2)}</strong>
                    </div>
                    <button disabled={m.available===false||fulfilment==='booking'} onClick={() => change(m.id, 1)}>{m.available===false?'Sold out':'Add'}</button>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
        <aside className="basket">
          <h2>Your basket</h2>
          {kiosk?<p>Self service · Collect at the counter. Pay when collecting. Next available half-hour slot.</p>:<div className="toggle">
            <button className={fulfilment === "collection" ? "active" : ""} onClick={() => setFulfilment("collection")}>Collection</button>
            {!!store.radiusKm&&<button className={fulfilment === "delivery" ? "active" : ""} onClick={() => setFulfilment("delivery")}>Delivery</button>}
            {table&&<button className={fulfilment==='table'?'active':''} onClick={()=>setFulfilment('table')}>Table</button>}
            <button className={fulfilment==='booking'?'active':''} onClick={()=>setFulfilment('booking')}>Book</button>
          </div>}
          {fulfilment!=='booking'&&<> <ul>
            {lines.length === 0 && <li className="muted">Basket is empty</li>}
            {lines.map((l) => (
              <li key={l.id}>
                <span>{l.name}</span>
                <span className="qty">
                  <button onClick={() => change(l.id, -1)}>-</button>
                  {l.quantity}
                  <button onClick={() => change(l.id, 1)}>+</button>
                </span>
                <span>{(l.price * l.quantity).toFixed(2)}</span>
              </li>
            ))}
          </ul>
          <dl>
            <div><dt>Subtotal</dt><dd>{subtotal.toFixed(2)}</dd></div>
            {fulfilment === "delivery" && <div><dt>Delivery</dt><dd>{deliveryFee.toFixed(2)}</dd></div>}
            <div className="grand"><dt>Total</dt><dd>{(subtotal + deliveryFee).toFixed(2)}</dd></div>
          </dl></>}
          <form onSubmit={submit}>
            {!kiosk&&fulfilment!=='table'&&<label>Choose a time on the hour or half-hour<input required type="datetime-local" step={1800} value={slot} onChange={e=>setSlot(e.target.value)}/></label>}
            {fulfilment==='booking'&&<><p>Service {store.servicePrice.toFixed(2)} · Deposit due at venue {store.deposit.toFixed(2)}</p><label>Party size<input type="number" min={1} value={covers} onChange={e=>setCovers(Number(e.target.value))}/></label></>}
            {fulfilment==='delivery'&&<p>Minimum {store.minimumOrder.toFixed(2)} within {store.radiusKm} km. Order from your delivery address. We check your device location.</p>}
            {!kiosk&&<><input required placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input required placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} /></>}
            {fulfilment === "delivery" && <input required placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />}
            <button type="submit" disabled={busy} className="checkout">{busy?"Submitting…":fulfilment==="booking"?"Request booking":"Place order"}</button>
          </form>
          {result && <p className="result">{result}{kiosk&&<button onClick={()=>{setResult('');setCart({})}}>Start again</button>}</p>}
        </aside>
      </main>
    </div>
  );
}
