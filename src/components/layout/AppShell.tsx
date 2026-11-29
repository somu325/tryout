import Link from "next/link";
import type { ReactNode } from "react";

export interface AppShellProps {
  appName: string;
  children: ReactNode;
}

export function AppShell({ appName, children }: AppShellProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="text-sm font-semibold tracking-tight text-slate-900"
            >
              {appName}
            </Link>
            <span className="hidden rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600 sm:inline-block">
              SSR + Postgres + Redis
            </span>
          </div>

          <nav className="flex items-center gap-4 text-sm text-slate-600">
            <Link href="/" className="hover:text-slate-900">
              Dashboard
            </Link>
            <a
              href="/api/health"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900"
            >
              /api/health
            </a>
            <a
              href="/api/xml"
              target="_blank"
              rel="noreferrer"
              className="hover:text-slate-900"
            >
              /api/xml
            </a>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        {children}
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 text-xs text-slate-500 sm:px-6">
          <span>Next.js Full-Stack TypeScript Template</span>
          <span>Server-Side Rendered · Reusable DB &amp; Redis Pools</span>
        </div>
      </footer>
    </div>
  );
}
