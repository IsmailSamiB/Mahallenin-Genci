import type { Category, LatLng } from "@/data/types";

/** Yaşlının kategoriye dokununca gördüğü büyük seçenekler */

export interface Pick {
  id: string;
  label: string; // düğmede görünen
  item: string; // görevde ve soruda geçen ad
}

export interface ShoppingPick extends Pick {
  unit: string;
  step: number;
  defaultQty: number;
}

// Alışverişte en çok istenenler (çoklu seçim + kilo/miktar)
export const SHOPPING: ShoppingPick[] = [
  { id: "ekmek", label: "Ekmek", item: "ekmek", unit: "adet", step: 1, defaultQty: 1 },
  { id: "su", label: "Su", item: "su", unit: "adet", step: 1, defaultQty: 1 },
  { id: "sut", label: "Süt", item: "süt", unit: "L", step: 1, defaultQty: 1 },
  { id: "yumurta", label: "Yumurta", item: "yumurta", unit: "adet", step: 5, defaultQty: 15 },
  { id: "peynir", label: "Peynir", item: "peynir", unit: "kg", step: 0.5, defaultQty: 0.5 },
  { id: "domates", label: "Domates", item: "domates", unit: "kg", step: 0.5, defaultQty: 1 },
  { id: "meyve", label: "Meyve", item: "meyve", unit: "kg", step: 0.5, defaultQty: 1 },
  { id: "cay", label: "Çay", item: "çay", unit: "paket", step: 1, defaultQty: 1 },
];

export function fmtQty(qty: number, unit: string) {
  const num = Number.isInteger(qty) ? String(qty) : String(qty).replace(".", ",");
  return `${num} ${unit}`;
}

export const MEDICINE: Pick[] = [
  { id: "recete", label: "Reçetemdeki ilaçlar", item: "reçetedeki ilaçlar" },
  { id: "tansiyon", label: "Tansiyon ilacı", item: "tansiyon ilacı" },
  { id: "seker", label: "Şeker ilacı", item: "şeker ilacı" },
  { id: "agri", label: "Ağrı kesici", item: "ağrı kesici" },
];

export const DIGITAL: Pick[] = [
  { id: "mhrs", label: "Doktor randevusu (MHRS)", item: "MHRS randevusu" },
  { id: "edevlet", label: "e-Devlet şifresi", item: "e-Devlet şifresi" },
  { id: "goruntulu", label: "Görüntülü arama", item: "görüntülü arama" },
  { id: "ayar", label: "Telefon ayarı", item: "telefon ayarı" },
];

export const HEAVY: Pick[] = [
  { id: "kargo", label: "Kargomu getirin", item: "kargo teslim alma" },
  { id: "poset", label: "Ağır market poşeti", item: "ağır market poşeti" },
];

export interface HealthPlace {
  name: string;
  kind: "asm" | "hastane";
  coords: LatLng;
}

// Pilot bölgelerdeki sağlık ocakları (Aile Sağlığı Merkezi) ve devlet hastaneleri (demo verisi)
export const HEALTH: Record<string, HealthPlace[]> = {
  moda: [
    { name: "Caferağa Aile Sağlığı Merkezi", kind: "asm", coords: [40.9861, 29.0279] },
    { name: "Osmanağa Aile Sağlığı Merkezi", kind: "asm", coords: [40.9921, 29.0262] },
    { name: "Haydarpaşa Numune Hastanesi", kind: "hastane", coords: [40.9996, 29.0186] },
  ],
  etiler: [
    { name: "Etiler Aile Sağlığı Merkezi", kind: "asm", coords: [41.0812, 29.0339] },
    { name: "Levent Aile Sağlığı Merkezi", kind: "asm", coords: [41.0785, 29.0118] },
    { name: "Beşiktaş Devlet Hastanesi", kind: "hastane", coords: [41.0467, 29.0055] },
  ],
  davutpasa: [
    { name: "Davutpaşa Aile Sağlığı Merkezi", kind: "asm", coords: [41.0286, 28.8907] },
    { name: "Terazidere Aile Sağlığı Merkezi", kind: "asm", coords: [41.0353, 28.8972] },
    { name: "Bayrampaşa Devlet Hastanesi", kind: "hastane", coords: [41.0436, 28.9066] },
  ],
};

export const KIND_LABEL: Record<HealthPlace["kind"], string> = { asm: "Sağlık ocağı", hastane: "Hastane" };

export const PICK_TITLE: Record<Category, string> = {
  pazar: "Ne alalım?",
  ilac: "Hangi ilaç?",
  dijital: "Ne konuda yardım?",
  poset: "Ne taşıyalım?",
  refakat: "Nereye gidelim?",
};
