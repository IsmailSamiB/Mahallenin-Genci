import { BadgeCheck, GraduationCap, HandHeart, House, IdCard, ScanFace, ShieldCheck, Star, Trophy, type LucideIcon } from "lucide-react";
import type { Category, Youth } from "@/data/types";

/* Güven kademeleri: yeni gelen genç eve giremez, güvenini görev görev kazanır. */

export interface Tier {
  level: 1 | 2 | 3;
  name: string;
  rule: string; // ne yapabilir
  need: string; // bu seviyeye nasıl gelinir
}

export const TIERS: Tier[] = [
  { level: 1, name: "Kapı Komşusu", rule: "Kapıda teslim: ilaç ve alışveriş. Eve girmez.", need: "Kimlik, selfie, yerleşim yeri ve adli sicil doğrulaması" },
  { level: 2, name: "Mahalle Eli", rule: "Ağır poşet ve kargoyu kapının içine bırakabilir.", need: "10 başarılı görev ve en az 4,5 puan" },
  { level: 3, name: "Evin Torunu", rule: "Eve girebilir: telefon yardımı ve refakat.", need: "30 görev, en az 4,8 puan, ev içi eğitim ve mülakat" },
];

/** Görev türünün istediği en düşük seviye */
export const CATEGORY_TIER: Record<Category, 1 | 2 | 3> = { ilac: 1, pazar: 1, poset: 2, dijital: 3, refakat: 3 };

export const isVerified = (y: Youth) => y.verified.kimlik && y.verified.selfie && y.verified.ikametgah && y.verified.adliSicil;

export function tierOf(y: Youth): Tier {
  const lvl = y.completed >= 30 && y.rating >= 4.8 && y.trained ? 3 : y.completed >= 10 && y.rating >= 4.5 ? 2 : 1;
  return TIERS[lvl - 1];
}

export const canTake = (y: Youth, c: Category) => !y.banned && tierOf(y).level >= CATEGORY_TIER[c];

/** Bir sonraki seviyeye ne kaldı */
export function nextStep(y: Youth): { tier: Tier; left: string[]; pct: number } | null {
  const cur = tierOf(y).level;
  if (cur === 3) return null;
  const tier = TIERS[cur];
  const goal = cur === 1 ? 10 : 30;
  const minRate = cur === 1 ? 4.5 : 4.8;
  const left: string[] = [];
  if (y.completed < goal) left.push(`${goal - y.completed} görev daha`);
  if (y.rating < minRate) left.push(`puanını ${String(minRate).replace(".", ",")} yap`);
  if (cur === 2 && !y.trained) left.push("ev içi eğitim ve mülakat");
  return { tier, left, pct: Math.min(100, Math.round((y.completed / goal) * 100)) };
}

export interface Badge {
  id: string;
  label: string;
  icon: LucideIcon;
  earned: boolean;
  hint: string;
}

export function badgesOf(y: Youth): Badge[] {
  return [
    { id: "kimlik", label: "Kimlik", icon: IdCard, earned: y.verified.kimlik, hint: "Kimlik kartının çipi okundu" },
    { id: "selfie", label: "Yüz doğrulandı", icon: ScanFace, earned: y.verified.selfie, hint: "Selfie, kimlikteki fotoğrafla eşleşti" },
    { id: "sicil", label: "Temiz sicil", icon: ShieldCheck, earned: y.verified.adliSicil, hint: "e-Devlet adli sicil kaydı" },
    { id: "sakin", label: "Mahalle sakini", icon: House, earned: y.verified.ikametgah, hint: "Bu mahallede oturuyor" },
    { id: "g10", label: "10 görev", icon: BadgeCheck, earned: y.completed >= 10, hint: "10 başarılı görev" },
    { id: "yildiz", label: "Beş yıldız", icon: Star, earned: y.rating >= 4.9 && y.completed >= 10, hint: "Puanı 4,9 ve üstü" },
    { id: "egitim", label: "Ev içi eğitim", icon: GraduationCap, earned: !!y.trained, hint: "Eğitim ve mülakattan geçti" },
    { id: "g50", label: "50 görev", icon: Trophy, earned: y.completed >= 50, hint: "50 başarılı görev" },
    { id: "refakat", label: "Refakat", icon: HandHeart, earned: tierOf(y).level === 3, hint: "Refakat ve ev içi yardım yapabilir" },
  ];
}

/* Örnek yüz fotoğrafı (kamera yoksa ve demo için): her gence sabit, yüzü net görünen bir portre */
const LOOKS: Record<string, { skin: string; hair: string; bg: string; style: "kisa" | "uzun" | "dalgali"; shirt: string }> = {
  "y-emre": { skin: "#e8b48e", hair: "#2b1d14", bg: "#cfe5d8", style: "kisa", shirt: "#2b6f52" },
  "y-can": { skin: "#f0c6a2", hair: "#6b4226", bg: "#dbe6f3", style: "dalgali", shirt: "#214b75" },
  "y-zeynep": { skin: "#e2a982", hair: "#3a2416", bg: "#f6e1d3", style: "uzun", shirt: "#9a4318" },
};

export function facePhoto(y: Pick<Youth, "id" | "photo">) {
  if (y.photo) return y.photo;
  const l = LOOKS[y.id] ?? LOOKS["y-emre"];
  const back =
    l.style === "uzun" ? `<path d='M58 92c-6 40 2 78 10 98h124c8-20 16-58 10-98-8-46-136-46-144 0z' fill='${l.hair}'/>` : "";
  const top =
    l.style === "kisa"
      ? `<path d='M74 96c0-34 22-50 56-50s56 16 56 50c-10-14-30-22-56-22s-46 8-56 22z' fill='${l.hair}'/>`
      : l.style === "dalgali"
        ? `<path d='M70 104c-6-40 20-62 60-62s66 22 60 62c-6-10-12-18-20-20 2-8-6-14-14-10-6-8-18-8-26-2-8-6-20-4-26 4-12-2-22 10-34 28z' fill='${l.hair}'/>`
        : `<path d='M72 108c-2-40 22-60 58-60s60 20 58 60c-14-22-34-34-58-36-20 4-44 16-58 36z' fill='${l.hair}'/>`;
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260' viewBox='0 0 260 260'>
<rect width='260' height='260' fill='${l.bg}'/>${back}
<path d='M40 260c6-46 42-70 90-70s84 24 90 70z' fill='${l.shirt}'/>
<rect x='112' y='160' width='36' height='38' rx='14' fill='${l.skin}'/>
<ellipse cx='130' cy='118' rx='52' ry='60' fill='${l.skin}'/>
<ellipse cx='78' cy='124' rx='8' ry='12' fill='${l.skin}'/><ellipse cx='182' cy='124' rx='8' ry='12' fill='${l.skin}'/>
${top}
<path d='M100 108q10-6 20 0M140 108q10-6 20 0' stroke='${l.hair}' stroke-width='5' fill='none' stroke-linecap='round'/>
<circle cx='110' cy='124' r='5' fill='#1b1d22'/><circle cx='150' cy='124' r='5' fill='#1b1d22'/>
<path d='M130 128q-6 14 2 18' stroke='#b07a58' stroke-width='3' fill='none' stroke-linecap='round'/>
<path d='M112 154q18 14 36 0' stroke='#8a3b2a' stroke-width='5' fill='none' stroke-linecap='round'/>
</svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}

/** Kimlik kartı ön yüzü (demo görseli) */
export function sampleIdCard(name: string) {
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='480' height='300'><rect width='480' height='300' rx='18' fill='#e9eef3'/><rect width='480' height='54' rx='18' fill='#a61c14'/><rect y='36' width='480' height='18' fill='#a61c14'/><text x='24' y='36' font-family='sans-serif' font-size='18' font-weight='700' fill='#fff'>TÜRKİYE CUMHURİYETİ KİMLİK KARTI</text><rect x='24' y='76' width='130' height='160' rx='8' fill='#c9d3dc'/><circle cx='89' cy='136' r='34' fill='#9aa8b5'/><rect x='49' y='180' width='80' height='46' rx='20' fill='#9aa8b5'/><text x='178' y='100' font-family='sans-serif' font-size='13' fill='#595750'>Adı Soyadı</text><text x='178' y='124' font-family='sans-serif' font-size='20' font-weight='700' fill='#1b1d22'>${name.toLocaleUpperCase("tr-TR")}</text><text x='178' y='160' font-family='sans-serif' font-size='13' fill='#595750'>T.C. Kimlik No</text><text x='178' y='184' font-family='monospace' font-size='20' fill='#1b1d22'>•••••••••42</text><rect x='388' y='206' width='60' height='44' rx='6' fill='#d9a441'/><path d='M398 218h40M398 228h40M398 238h40M418 206v44' stroke='#a77c22' stroke-width='2'/></svg>`;
  return "data:image/svg+xml;utf8," + encodeURIComponent(svg);
}
