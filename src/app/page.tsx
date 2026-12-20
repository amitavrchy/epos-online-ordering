import { fetchMenu } from "@/lib/api";
import { OrderingApp } from "@/components/OrderingApp";

export default async function Home() {
  const menu = await fetchMenu();
  return <OrderingApp menu={menu} />;
}
