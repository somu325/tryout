import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "CraveHub — Multi-Branch Food Ordering, Menus & Tracking",
  description:
    "Explore branches, flagship restaurant stores (McDonald's, KFC, Domino's, Burger King, Taco Bell, Starbucks, Subway), menus, catalogs, offers, blogs, cart checkout, and live order tracking.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
