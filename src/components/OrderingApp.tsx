"use client";

import { useMemo, useState } from "react";
import { placeOrder, type MenuItem } from "@/lib/api";

type Fulfilment = "collection" | "delivery";

export function OrderingApp({ menu }: { menu: MenuItem[] }) {
  const [cart, setCart] = useState<Record<string, number>>({});
  const [fulfilment, setFulfilment] = useState<Fulfilment>("collection");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [result, setResult] = useState<string>("");

  const categories = useMemo(() => [...new Set(menu.map((m) => m.category))], [menu]);
  const lines = menu.filter((m) => cart[m.id]).map((m) => ({ ...m, quantity: cart[m.id] }));
  const subtotal = lines.reduce((s, l) => s + l.price * l.quantity, 0);
  const deliveryFee = fulfilment === "delivery" && lines.length ? 2.5 : 0;

  const change = (id: string, delta: number) =>
    setCart((c) => {
      const q = Math.max(0, (c[id] ?? 0) + delta);
      const next = { ...c, [id]: q };
      if (q === 0) delete next[id];
      return next;
    });

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!lines.length) return setResult("Add items to your basket first.");
    const res = await placeOrder({
      fulfilment,
      customer: { name, phone, address: fulfilment === "delivery" ? address : undefined },
      items: lines.map((l) => ({ productId: l.id, quantity: l.quantity })),
    });
    setResult(res.ok ? "Order placed" + (res.reference ? " - reference " + res.reference : "") : res.message ?? "Order failed");
  };

  return (
    <div className="page">
      <header className="hero">
        <h1>Order online</h1>
        <p>Choose collection or delivery</p>
      </header>
      <main className="layout">
        <section>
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
                    <button onClick={() => change(m.id, 1)}>Add</button>
                  </article>
                ))}
              </div>
            </div>
          ))}
        </section>
        <aside className="basket">
          <h2>Your basket</h2>
          <div className="toggle">
            <button className={fulfilment === "collection" ? "active" : ""} onClick={() => setFulfilment("collection")}>Collection</button>
            <button className={fulfilment === "delivery" ? "active" : ""} onClick={() => setFulfilment("delivery")}>Delivery</button>
          </div>
          <ul>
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
          </dl>
          <form onSubmit={submit}>
            <input required placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
            <input required placeholder="Phone" value={phone} onChange={(e) => setPhone(e.target.value)} />
            {fulfilment === "delivery" && <input required placeholder="Delivery address" value={address} onChange={(e) => setAddress(e.target.value)} />}
            <button type="submit" className="checkout">Place order</button>
          </form>
          {result && <p className="result">{result}</p>}
        </aside>
      </main>
    </div>
  );
}
