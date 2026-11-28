import { StreetArt } from "@/components/StreetArt";
import { cn } from "@/lib/utils";

/**
 * Açılış sahnesi: animasyonlu İstanbul sokağı, kanat çırpan martılar ve komşuluk teslimatı.
 */
export function HeroScene({ className }: { className?: string }) {
  return (
    <div className={cn("hero-scene relative overflow-hidden rounded-2xl", className)}>
      <StreetArt className="block h-auto w-full" />
    </div>
  );
}
