import * as React from "react";
import { cn } from "@/lib/utils";

/** Kart: ince çizgi, çok hafif gölge */
export function Card({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("rounded-2xl border border-line bg-surface shadow-card", className)} {...p} />;
}

type Tone = "neutral" | "green" | "orange" | "rose" | "sky" | "amber";
const TONES: Record<Tone, string> = {
  neutral: "bg-sunken text-muted",
  green: "bg-green-soft text-green",
  orange: "bg-accent-soft text-accent-ink",
  rose: "bg-rose-soft text-rose",
  sky: "bg-primary-soft text-primary-dark",
  amber: "bg-amber-soft text-amber",
};

/** Küçük durum etiketi */
export function Badge({ className, tone = "neutral", ...p }: React.HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-md px-2 py-0.5 text-[12px] font-semibold", TONES[tone], className)}
      {...p}
    />
  );
}

/** Gruplu liste */
export function List({ className, ...p }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface shadow-card", className)} {...p} />;
}

export function SectionTitle({ children, action }: { children: React.ReactNode; action?: React.ReactNode }) {
  return (
    <div className="mb-2 mt-1 flex items-end justify-between">
      <h2 className="text-[19px] font-bold leading-tight">{children}</h2>
      {action}
    </div>
  );
}
