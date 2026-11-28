import { HeartHandshake, Package, Pill, ShoppingBasket, Smartphone, type LucideIcon } from "lucide-react";
import type { Category } from "@/data/types";
import { cn } from "@/lib/utils";

const ICONS: Record<Category, LucideIcon> = {
  ilac: Pill,
  pazar: ShoppingBasket,
  poset: Package,
  dijital: Smartphone,
  refakat: HeartHandshake,
};

/** İstanbul metro hatları semantiğiyle kategori renk kodlaması */
const TONES: Record<Category, string> = {
  ilac: "bg-rose-soft text-rose",
  pazar: "bg-green-soft text-green",
  poset: "bg-clay-soft text-clay",
  dijital: "bg-primary-soft text-primary-dark",
  refakat: "bg-amber-soft text-amber",
};

export function CatIcon({ c, size = "md", className }: { c: Category; size?: "sm" | "md" | "lg" | "xl"; className?: string }) {
  const Icon = ICONS[c];
  const box = { sm: "size-8", md: "size-10", lg: "size-13", xl: "size-20" }[size];
  const ic = { sm: "size-4", md: "size-5", lg: "size-7", xl: "size-11" }[size];
  return (
    <span className={cn("grid shrink-0 place-items-center rounded-xl", box, TONES[c], className)}>
      <Icon className={ic} strokeWidth={2} />
    </span>
  );
}
