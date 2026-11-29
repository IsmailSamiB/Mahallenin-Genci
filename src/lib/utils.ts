import { useEffect, useRef, useState } from "react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

const seenCounts = new Map<string, number>();

export function rememberCount(key: string, value: number) {
  if (!seenCounts.has(key)) seenCounts.set(key, value);
}

export function prefersReducedMotion() {
  return typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Değer değiştiğinde sayıları yumuşakça sayarak günceller (reduced-motion uyumlu). */
export function useCountUp(target: number, duration = 450, key?: string): number {
  const initial = key && seenCounts.has(key) ? seenCounts.get(key)! : target;
  const [display, setDisplay] = useState(initial);
  const currentRef = useRef(initial);

  useEffect(() => {
    if (key) seenCounts.set(key, target);
    const from = currentRef.current;
    if (from === target || prefersReducedMotion()) {
      currentRef.current = target;
      setDisplay(target);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      const next = Math.round(from + (target - from) * eased);
      currentRef.current = next;
      setDisplay(next);
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [target, duration, key]);

  return display;
}

const TR_VOWELS = "aeıioöuü";

function trLastVowel(word: string) {
  const lower = word.trim().toLocaleLowerCase("tr-TR");
  let last = "";
  for (const ch of lower) if (TR_VOWELS.includes(ch)) last = ch;
  const endsWithVowel = lower.length > 0 && TR_VOWELS.includes(lower[lower.length - 1]);
  const v = last === "e" || last === "i" ? "i" : last === "o" || last === "u" ? "u" : last === "ö" || last === "ü" ? "ü" : "ı";
  return { v, endsWithVowel };
}

/** Türkçe ilgi eki: Hüseyin Bey'in, Ayşe Hanım'ın, Emre'nin */
export function trGen(word: string) {
  const { v, endsWithVowel } = trLastVowel(word);
  return `${word}'${endsWithVowel ? "n" : ""}${v}n`;
}

/** Türkçe belirtme eki: Emre'yi, Can'ı, Zeynep'i */
export function trAcc(word: string) {
  const { v, endsWithVowel } = trLastVowel(word);
  return `${word}'${endsWithVowel ? "y" : ""}${v}`;
}

/** Türkçe yönelme eki: Selin'e, Burak'a, Ayşe'ye */
export function trDat(word: string) {
  const { v, endsWithVowel } = trLastVowel(word);
  return `${word}'${endsWithVowel ? "y" : ""}${v === "i" || v === "ü" ? "e" : "a"}`;
}

export const tl = (n: number) => new Intl.NumberFormat("tr-TR", { style: "currency", currency: "TRY", maximumFractionDigits: 0 }).format(n);

export function ago(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return "az önce";
  if (m < 60) return `${m} dk önce`;
  return `${Math.round(m / 60)} sa önce`;
}

export function greeting() {
  const h = new Date().getHours();
  return h < 11 ? "Günaydın" : h < 18 ? "İyi günler" : "İyi akşamlar";
}

export const today = () => new Intl.DateTimeFormat("tr-TR", { weekday: "long", day: "numeric", month: "long" }).format(new Date());

export function distKm(a: [number, number], b: [number, number]) {
  const R = 6371, toR = Math.PI / 180;
  const dLat = (b[0] - a[0]) * toR, dLng = (b[1] - a[1]) * toR;
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * toR) * Math.cos(b[0] * toR) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
}

/** Fotoğrafı küçültüp dataURL'e çevir (localStorage dostu) */
export function shrinkImage(file: File, max = 520): Promise<string> {
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => {
      const s = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement("canvas");
      c.width = img.width * s;
      c.height = img.height * s;
      c.getContext("2d")!.drawImage(img, 0, 0, c.width, c.height);
      res(c.toDataURL("image/jpeg", 0.7));
    };
    img.onerror = rej;
    img.src = URL.createObjectURL(file);
  });
}
