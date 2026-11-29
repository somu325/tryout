import type { ReactNode } from "react";

interface BaseProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = "" }: BaseProps) {
  return (
    <section
      className={`rounded-xl border border-slate-200 bg-white shadow-xs ${className}`.trim()}
    >
      {children}
    </section>
  );
}

export function CardHeader({ children, className = "" }: BaseProps) {
  return (
    <div
      className={`border-b border-slate-100 px-5 py-4 ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export function CardTitle({ children, className = "" }: BaseProps) {
  return (
    <h2 className={`text-base font-semibold text-slate-900 ${className}`.trim()}>
      {children}
    </h2>
  );
}

export function CardDescription({ children, className = "" }: BaseProps) {
  return (
    <p className={`mt-1 text-sm text-slate-600 ${className}`.trim()}>
      {children}
    </p>
  );
}

export function CardContent({ children, className = "" }: BaseProps) {
  return <div className={`px-5 py-4 ${className}`.trim()}>{children}</div>;
}
