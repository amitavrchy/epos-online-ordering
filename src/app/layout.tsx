import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Order online",
  description: "Order for collection or delivery",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
