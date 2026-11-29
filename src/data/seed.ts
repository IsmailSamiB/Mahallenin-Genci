import type { Category, Coupon, Elder, Merchant, Neighborhood, Routine, Task, Youth } from "./types";

export const CATEGORY: Record<Category, { label: string; short: string; fee: number; minutes: number; needsPickup: boolean }> = {
  ilac: { label: "Eczaneden ilaç", short: "İlaç", fee: 175, minutes: 15, needsPickup: true },
  pazar: { label: "Semt pazarı / manav", short: "Pazar", fee: 225, minutes: 25, needsPickup: true },
  poset: { label: "Ağır poşet ve kargo", short: "Poşet", fee: 150, minutes: 15, needsPickup: true },
  dijital: { label: "Telefon ve e-Devlet yardımı", short: "Dijital", fee: 200, minutes: 20, needsPickup: false },
  refakat: { label: "Refakat ve kısa yürüyüş", short: "Refakat", fee: 300, minutes: 45, needsPickup: false },
};

export const YOUTH_SHARE = 0.85; // turun ilk işi (ve tek başına iş)
export const TOUR_SHARE = 0.7; // aynı turdaki ek işler: genç zaten yolda
/** Gencin bir işten alacağı tutar; index = turdaki sırası (0'dan) */
export const youthPay = (fee: number, index = 0) => Math.round(fee * (index === 0 ? YOUTH_SHARE : TOUR_SHARE));

export const NEIGHBORHOODS: Neighborhood[] = [
  { id: "moda", name: "Caferağa · Moda", district: "Kadıköy", loc: "Caferağa'da", campus: "Marmara Üni. Göztepe yurtları", center: [40.9848, 29.0268] },
  { id: "etiler", name: "Etiler", district: "Beşiktaş", loc: "Etiler'de", campus: "Boğaziçi Üni. Kuzey Kampüs", center: [41.0818, 29.0345] },
  { id: "davutpasa", name: "Davutpaşa", district: "Esenler", loc: "Davutpaşa'da", campus: "YTÜ Davutpaşa Kampüsü", center: [41.0278, 28.8905] },
];

export const ELDERS: Elder[] = [
  // Kadıköy
  { id: "e-ayse", neighborhoodId: "moda", mahalle: "Caferağa", name: "Ayşe Yılmaz", short: "Ayşe Hanım", age: 74, address: "Caferağa Mah., Moda Cd. yakını, No: 12 D: 3", coords: [40.9836, 29.0262], askida: false, familyName: "Selin", familyRelation: "kızınız", familyCity: "İzmir" },
  { id: "e-necla", neighborhoodId: "moda", mahalle: "Caferağa", name: "Necla Şahin", short: "Necla Hanım", age: 79, address: "Caferağa Mah., Dr. Esat Işık Cd. civarı", coords: [40.9859, 29.0292], askida: false },
  { id: "e-riza", neighborhoodId: "moda", mahalle: "Caferağa", name: "Rıza Kılıç", short: "Rıza Bey", age: 83, address: "Caferağa Mah., Bahariye arka sokak", coords: [40.9822, 29.0238], askida: true },
  // Beşiktaş
  { id: "e-huseyin", neighborhoodId: "etiler", mahalle: "Etiler", name: "Hüseyin Demir", short: "Hüseyin Bey", age: 81, address: "Etiler Mah., Nispetiye Cd. arkası", coords: [41.0808, 29.0331], askida: false, familyName: "Burak", familyRelation: "oğlunuz", familyCity: "Ankara" },
  { id: "e-sevim", neighborhoodId: "etiler", mahalle: "Etiler", name: "Sevim Aksoy", short: "Sevim Hanım", age: 76, address: "Etiler Mah., Ahmet Adnan Saygun yakını", coords: [41.0826, 29.0352], askida: true },
  // Esenler
  { id: "e-fatma", neighborhoodId: "davutpasa", mahalle: "Çifte Havuzlar", name: "Fatma Kaya", short: "Fatma Hanım", age: 69, address: "Davutpaşa Mah., kampüs karşısı sokak", coords: [41.0291, 28.8921], askida: true, familyName: "Murat", familyRelation: "oğlunuz", familyCity: "Almanya" },
  // Komşu mahalleler (yarıçap seçimi anlamlı olsun diye farklı uzaklıklarda)
  { id: "e-gulsen", neighborhoodId: "moda", mahalle: "Rasimpaşa", name: "Gülsen Arı", short: "Gülsen Hanım", age: 77, address: "Rasimpaşa Mah., Rıhtım arkası", coords: [40.9963, 29.0245], askida: false },
  { id: "e-nuriye", neighborhoodId: "moda", mahalle: "Hasanpaşa", name: "Nuriye Tan", short: "Nuriye Hanım", age: 81, address: "Hasanpaşa Mah., Salı Pazarı yakını", coords: [40.9955, 29.0425], askida: true },
  { id: "e-kemal", neighborhoodId: "moda", mahalle: "Fenerbahçe", name: "Kemal Er", short: "Kemal Bey", age: 79, address: "Fenerbahçe Mah., Kalamış tarafı", coords: [40.9735, 29.0365], askida: false },
  { id: "e-orhan", neighborhoodId: "etiler", mahalle: "Levent", name: "Orhan Koç", short: "Orhan Bey", age: 84, address: "Levent Mah., Çarşı arkası", coords: [41.0815, 29.0185], askida: false },
  { id: "e-leman", neighborhoodId: "etiler", mahalle: "Arnavutköy", name: "Leman Uz", short: "Leman Hanım", age: 73, address: "Arnavutköy Mah., Boğaz tarafı", coords: [41.0685, 29.0405], askida: true },
  { id: "e-hatice", neighborhoodId: "davutpasa", mahalle: "Terazidere", name: "Hatice Ay", short: "Hatice Hanım", age: 75, address: "Terazidere Mah., metro durağı yakını", coords: [41.0322, 28.9005], askida: true },
  { id: "e-ali", neighborhoodId: "davutpasa", mahalle: "Yavuz Selim", name: "Ali Çelik", short: "Ali Bey", age: 80, address: "Yavuz Selim Mah. (Esenler), park karşısı", coords: [41.03529, 28.89256], askida: false },
  { id: "e-mehmet", neighborhoodId: "davutpasa", mahalle: "Davutpaşa", name: "Mehmet Öz", short: "Mehmet Bey", age: 72, address: "Davutpaşa Mah., cami arkası", coords: [41.0272, 28.8888], askida: false },
];

export const YOUTHS: Youth[] = [
  { id: "y-emre", neighborhoodId: "moda", name: "Emre Aydın", age: 21, school: "Marmara Üni. · İşletme 3. sınıf", coords: [40.9881, 29.0303], rating: 4.9, completed: 37, trained: true, verified: { kimlik: false, selfie: false, ikametgah: false, adliSicil: false } },
  { id: "y-can", neighborhoodId: "etiler", name: "Can Öztürk", age: 20, school: "Boğaziçi Üni. · Psikoloji 2. sınıf", coords: [41.0842, 29.0418], rating: 4.8, completed: 22, verified: { kimlik: false, selfie: false, ikametgah: false, adliSicil: false } },
  { id: "y-zeynep", neighborhoodId: "davutpasa", name: "Zeynep Arslan", age: 22, school: "YTÜ · Bilgisayar Müh. 4. sınıf", coords: [41.0243, 28.8862], rating: 5.0, completed: 51, trained: true, verified: { kimlik: false, selfie: false, ikametgah: false, adliSicil: false } },
];

export const MERCHANTS: Merchant[] = [
  { id: "m-nergis", neighborhoodId: "moda", name: "Nergis Eczanesi", kind: "Eczane", coords: [40.9869, 29.0281], offer: "", supporter: true },
  { id: "m-manav", neighborhoodId: "moda", name: "Moda Manavı", kind: "Manav / pazar", coords: [40.9853, 29.0246], offer: "1 kg mevsim meyvesi", supporter: true },
  { id: "m-kahve", neighborhoodId: "moda", name: "Moda Kahve Durağı", kind: "Kahveci", coords: [40.9864, 29.0266], offer: "Bir kahve", supporter: true },
  { id: "m-firin", neighborhoodId: "moda", name: "Fikret Usta Fırını", kind: "Fırın", coords: [40.9829, 29.0286], offer: "Simit + çay ikramı", supporter: true },
  { id: "m-kargo", neighborhoodId: "moda", name: "Mahalle Kargo Noktası", kind: "Kargo", coords: [40.9842, 29.0302], offer: "", supporter: false },
  { id: "m-lale", neighborhoodId: "etiler", name: "Lale Eczanesi", kind: "Eczane", coords: [41.0821, 29.0318], offer: "", supporter: true },
  { id: "m-ekahve", neighborhoodId: "etiler", name: "Etiler Kahve Durağı", kind: "Kahveci", coords: [41.0815, 29.0362], offer: "Bir kahve", supporter: true },
  { id: "m-nisp", neighborhoodId: "etiler", name: "Nispetiye Manavı", kind: "Manav / pazar", coords: [41.0801, 29.0346], offer: "%15 meyve indirimi", supporter: true },
  { id: "m-papatya", neighborhoodId: "davutpasa", name: "Papatya Eczanesi", kind: "Eczane", coords: [41.0296, 28.8894], offer: "", supporter: true },
  { id: "m-dkahve", neighborhoodId: "davutpasa", name: "Davutpaşa Kahve Durağı", kind: "Kahveci", coords: [41.0279, 28.8908], offer: "Bir kahve", supporter: true },
  { id: "m-dpazar", neighborhoodId: "davutpasa", name: "Davutpaşa Semt Pazarı", kind: "Semt pazarı", coords: [41.0268, 28.8932], offer: "Bir gözleme", supporter: true },
  { id: "m-yurt", neighborhoodId: "davutpasa", name: "Kampüs Kantini", kind: "Kafe", coords: [41.0251, 28.8874], offer: "Tost + ayran", supporter: true },
];

export function pickupFor(neighborhoodId: string, category: Category): string | undefined {
  const kinds: Record<Category, string[]> = {
    ilac: ["Eczane"],
    pazar: ["Manav / pazar", "Semt pazarı"],
    poset: ["Kargo", "Manav / pazar", "Semt pazarı"],
    dijital: [],
    refakat: [],
  };
  return MERCHANTS.find((m) => m.neighborhoodId === neighborhoodId && kinds[category].includes(m.kind))?.id;
}

const now = Date.now();
const code = () => String(1000 + Math.floor(Math.random() * 9000));

export function seedTasks(): Task[] {
  return [
    { id: "t-necla", elderId: "e-necla", neighborhoodId: "moda", category: "pazar", title: "Manavdan sebze", detail: "1 kg domates, 2 demet maydanoz, 1 kg portakal", status: "open", funding: "aile", fee: 225, pickupId: "m-manav", doorCode: code(), createdAt: now - 1000 * 60 * 22, updatedAt: now - 1000 * 60 * 22 },
    { id: "t-riza", elderId: "e-riza", neighborhoodId: "moda", category: "dijital", title: "Görüntülü arama kurulumu", detail: "Torunlarla WhatsApp görüntülü arama, yazıları büyütme", status: "open", funding: "askida", fee: 200, doorCode: code(), createdAt: now - 1000 * 60 * 9, updatedAt: now - 1000 * 60 * 9 },
    { id: "t-sevim", elderId: "e-sevim", neighborhoodId: "etiler", category: "poset", title: "Market poşeti taşıma", detail: "2 büyük market poşeti, 3. kat", status: "open", funding: "askida", fee: 150, pickupId: "m-nisp", doorCode: code(), createdAt: now - 1000 * 60 * 14, updatedAt: now - 1000 * 60 * 14 },
    { id: "t-mehmet", elderId: "e-mehmet", neighborhoodId: "davutpasa", category: "pazar", title: "Salı pazarı alışverişi", detail: "Pazar listesi: patates, soğan, yumurta (30'lu)", status: "open", funding: "aile", fee: 225, pickupId: "m-dpazar", doorCode: code(), createdAt: now - 1000 * 60 * 31, updatedAt: now - 1000 * 60 * 31 },
    { id: "t-gulsen", elderId: "e-gulsen", neighborhoodId: "moda", category: "ilac", title: "Eczaneden reçeteli ilaç", detail: "Reçete no: 8K2PZ1 · Şeker ilacı, 2 kutu", status: "open", funding: "aile", fee: 175, pickupId: "m-nergis", doorCode: code(), createdAt: now - 1000 * 60 * 6, updatedAt: now - 1000 * 60 * 6 },
    { id: "t-nuriye", elderId: "e-nuriye", neighborhoodId: "moda", category: "poset", title: "Salı pazarından ağır poşet", detail: "2 file patates ve soğan, 3. kat", status: "open", funding: "askida", fee: 150, pickupId: "m-manav", doorCode: code(), createdAt: now - 1000 * 60 * 18, updatedAt: now - 1000 * 60 * 18 },
    { id: "t-kemal", elderId: "e-kemal", neighborhoodId: "moda", category: "refakat", title: "Kalamış'ta kısa yürüyüş", detail: "Sahilde 30 dk refakat, bastonla yürüyor", status: "open", funding: "aile", fee: 300, doorCode: code(), createdAt: now - 1000 * 60 * 40, updatedAt: now - 1000 * 60 * 40 },
    { id: "t-orhan", elderId: "e-orhan", neighborhoodId: "etiler", category: "dijital", title: "e-Devlet şifre yenileme", detail: "PTT'den alınan şifre ile giriş, emekli maaşı dökümü", status: "open", funding: "aile", fee: 200, doorCode: code(), createdAt: now - 1000 * 60 * 12, updatedAt: now - 1000 * 60 * 12 },
    { id: "t-leman", elderId: "e-leman", neighborhoodId: "etiler", category: "ilac", title: "Eczaneden reçeteli ilaç", detail: "Reçete no: 3M9QX4 · Göz damlası", status: "open", funding: "askida", fee: 175, pickupId: "m-lale", doorCode: code(), createdAt: now - 1000 * 60 * 25, updatedAt: now - 1000 * 60 * 25 },
    { id: "t-hatice", elderId: "e-hatice", neighborhoodId: "davutpasa", category: "poset", title: "Kargo teslim alma", detail: "Kargo şubesinden 1 koli, 4. kat asansörsüz", status: "open", funding: "askida", fee: 150, pickupId: "m-dpazar", doorCode: code(), createdAt: now - 1000 * 60 * 9, updatedAt: now - 1000 * 60 * 9 },
    { id: "t-ali", elderId: "e-ali", neighborhoodId: "davutpasa", category: "dijital", title: "Telefon ayarı", detail: "Zil sesini açma, rehbere aile numaralarını ekleme", status: "open", funding: "aile", fee: 200, doorCode: code(), createdAt: now - 1000 * 60 * 20, updatedAt: now - 1000 * 60 * 20 },
  ];
}

export function seedRoutines(): Routine[] {
  return [
    { id: "r1", elderId: "e-ayse", category: "pazar", day: "Her salı 10:00", limit: 400, note: "Salı pazarı: sebze, meyve" },
    { id: "r2", elderId: "e-ayse", category: "ilac", day: "Ayın 1'i", limit: 250, note: "Tansiyon ilacı (reçete e-Nabız'da)" },
    { id: "r3", elderId: "e-huseyin", category: "refakat", day: "Perşembe 15:00", limit: 300, note: "Parkta 30 dk yürüyüş" },
    { id: "r4", elderId: "e-fatma", category: "dijital", day: "İhtiyaç oldukça", limit: 0, note: "Görüntülü arama kurulumu" },
  ];
}

export const COUPONS: Coupon[] = [
  { id: "c1", from: "Moda Kahve Durağı", text: "Bir kahve ikramı", audience: "genc" },
  { id: "c2", from: "Fikret Usta Fırını", text: "Simit + çay ikramı", audience: "genc" },
  { id: "c3", from: "Medikal marka (sponsor)", text: "Tansiyon aletinde %20 indirim", audience: "aile" },
  { id: "c4", from: "Gıda markası (sponsor)", text: "Diyabetik ürünlerde 2 al 1 öde", audience: "aile" },
  { id: "c5", from: "Gençlik markası (sponsor)", text: "Müzik aboneliği 3 ay %50", audience: "genc" },
];
