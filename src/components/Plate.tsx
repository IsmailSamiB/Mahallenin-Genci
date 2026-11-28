import { cn } from "@/lib/utils";

/** İstanbul'un mavi emaye kapı numarası / sokak tabelası */
export function Plate({ children, size = "lg", className }: { children: React.ReactNode; size?: "lg" | "sm"; className?: string }) {
  return (
    <span className={cn("inline-flex rounded-[7px] bg-plate p-[3px] text-white shadow-[0_1px_3px_rgb(0_0_0/0.22)]", className)}>
      <span
        className={cn(
          "rounded-[5px] border-2 border-white/95 font-legible font-bold leading-none",
          size === "lg" ? "px-5 py-2.5 text-[46px] tracking-[0.14em]" : "px-2 py-1 text-[12px] tracking-wide",
        )}
      >
        {children}
      </span>
    </span>
  );
}
