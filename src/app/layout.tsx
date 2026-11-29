import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { getEnv } from "@/lib/env";
import "./globals.css";

export const metadata: Metadata = {
  title: "Next.js Full-Stack Template",
  description:
    "Production-grade Next.js TypeScript starter with SSR, XML generation, PostgreSQL pool, and Redis.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  const env = getEnv();

  return (
    <html lang="en">
      <body className="antialiased">
        <AppShell appName={env.APP_NAME}>{children}</AppShell>
      </body>
    </html>
  );
}
