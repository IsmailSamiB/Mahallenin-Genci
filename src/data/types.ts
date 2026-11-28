export type LatLng = [number, number];

export type Category = "ilac" | "pazar" | "poset" | "dijital" | "refakat";

export type TaskStatus = "open" | "accepted" | "picked" | "delivered";

export type Funding = "aile" | "askida";

export interface Neighborhood {
  id: string;
  name: string; // Mahalle
  district: string; // İlçe
  loc: string; // "Caferağa'da"
  campus: string;
  center: LatLng;
}

export interface Elder {
  id: string;
  neighborhoodId: string;
  name: string;
  short: string; // "Ayşe Hanım"
  age: number;
  address: string;
  coords: LatLng;
  askida: boolean; // Hediye Görev kapsamında mı (bağışçı/şirket öder)
  mahalle?: string; // pilot bölgedeki mahallesi
  familyName?: string; // uzaktaki aile
  familyRelation?: string; // "kızınız", "oğlunuz"
  familyCity?: string;
  pinnedYouthId?: string;
}

export interface Youth {
  id: string;
  neighborhoodId: string;
  name: string;
  age: number;
  school: string;
  coords: LatLng;
  rating: number;
  completed: number;
  verified: { ikametgah: boolean; adliSicil: boolean };
  radiusKm?: number; // görev yarıçapı
}

export interface Merchant {
  id: string;
  neighborhoodId: string;
  name: string;
  kind: string;
  coords: LatLng;
  offer: string; // gence verilen ödül
  supporter: boolean;
}

export interface Task {
  id: string;
  elderId: string;
  neighborhoodId: string;
  category: Category;
  title: string;
  detail: string; // KVKK: reçete/adres detayı — teslimatta silinir
  spoken?: string;
  status: TaskStatus;
  funding: Funding;
  fee: number; // TL
  pickupId?: string; // merchant id
  youthId?: string;
  doorCode: string;
  createdAt: number;
  updatedAt: number;
  photo?: string; // dataURL
  receiptTotal?: number;
  piiCleared?: boolean;
}

export interface Routine {
  id: string;
  elderId: string;
  category: Category;
  day: string;
  limit: number;
  note: string;
}

export interface Coupon {
  id: string;
  from: string;
  text: string;
  audience: "genc" | "aile";
}

export interface FeedItem {
  id: string;
  ts: number;
  text: string;
  taskId?: string;
  neighborhoodId?: string;
}
