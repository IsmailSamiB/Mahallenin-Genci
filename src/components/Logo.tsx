import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";

export function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={cn("size-8 shrink-0", className)} aria-hidden>
      <rect width="64" height="64" rx="16" fill="#1F7A4D" />
      <path d="M17 47V30l15-12 15 12v17" fill="none" stroke="#FFFFFF" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="32" cy="35" r="5" fill="#F2B35B" />
    </svg>
  );
}

/** Logo — 3 kez dokununca rol seçimine döner (demo kısayolu) */
export function Logo({ className, label = true }: { className?: string; label?: boolean }) {
  const nav = useNavigate();
  const taps = useRef<number[]>([]);
  const onTap = () => {
    const now = Date.now();
    taps.current = [...taps.current.filter((t) => now - t < 800), now];
    if (taps.current.length >= 3) nav("/");
  };
  return (
    <button onClick={onTap} aria-label="Mahallenin Genci" className={cn("inline-flex min-h-[44px] items-center gap-2.5 select-none", className)}>
      <Mark />
      {label && <span className="font-serif text-[17px] font-semibold tracking-tight text-text">Mahallenin Genci</span>}
    </button>
  );
}
