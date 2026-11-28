import type { Category } from "@/data/types";

/** Yaşlının söylediğinden ne istediğini çıkarır: kategori, ürünler, nereden alınacağı */

type Place = "firin" | "bakkal" | "manav" | "pazar" | "eczane";

interface Item {
  name: string; // ekranda ve fişte görünen ad
  stems: string[]; // ekli halleri de yakalamak için kökler (ekmeğ, ilacı…)
  category: Category;
  place?: Place;
}

const ITEMS: Item[] = [
  // Fırın
  { name: "ekmek", stems: ["ekmek", "ekmeğ", "ekmeg"], category: "pazar", place: "firin" },
  { name: "simit", stems: ["simit"], category: "pazar", place: "firin" },
  { name: "poğaça", stems: ["poğaça", "pogaca"], category: "pazar", place: "firin" },
  // Bakkal / market
  { name: "süt", stems: ["süt", "süd", "sut "], category: "pazar", place: "bakkal" },
  { name: "yumurta", stems: ["yumurta"], category: "pazar", place: "bakkal" },
  { name: "peynir", stems: ["peynir"], category: "pazar", place: "bakkal" },
  { name: "yoğurt", stems: ["yoğurt", "yogurt"], category: "pazar", place: "bakkal" },
  { name: "zeytin", stems: ["zeytin"], category: "pazar", place: "bakkal" },
  { name: "çay", stems: ["çay", "cay "], category: "pazar", place: "bakkal" },
  { name: "makarna", stems: ["makarna"], category: "pazar", place: "bakkal" },
  { name: "pirinç", stems: ["pirinç", "pirinc"], category: "pazar", place: "bakkal" },
  { name: "yağ", stems: [" yağ", "zeytinyağ"], category: "pazar", place: "bakkal" },
  { name: "deterjan", stems: ["deterjan"], category: "pazar", place: "bakkal" },
  { name: "tuvalet kağıdı", stems: ["tuvalet kağıd", "tuvalet kagid"], category: "pazar", place: "bakkal" },
  // Manav
  { name: "domates", stems: ["domates"], category: "pazar", place: "manav" },
  { name: "salatalık", stems: ["salatalık", "salatalik"], category: "pazar", place: "manav" },
  { name: "patates", stems: ["patates"], category: "pazar", place: "manav" },
  { name: "soğan", stems: ["soğan", "sogan"], category: "pazar", place: "manav" },
  { name: "elma", stems: ["elma"], category: "pazar", place: "manav" },
  { name: "portakal", stems: ["portakal"], category: "pazar", place: "manav" },
  { name: "mandalina", stems: ["mandalina"], category: "pazar", place: "manav" },
  { name: "muz", stems: ["muz"], category: "pazar", place: "manav" },
  { name: "meyve", stems: ["meyve"], category: "pazar", place: "manav" },
  { name: "sebze", stems: ["sebze"], category: "pazar", place: "manav" },
  { name: "limon", stems: ["limon"], category: "pazar", place: "manav" },
  // Eczane
  { name: "tansiyon ilacı", stems: ["tansiyon"], category: "ilac", place: "eczane" },
  { name: "şeker ilacı", stems: ["şeker ilac", "seker ilac", "insülin", "insulin"], category: "ilac", place: "eczane" },
  { name: "ağrı kesici", stems: ["ağrı kesici", "agri kesici"], category: "ilac", place: "eczane" },
];

// Ürün söylenmese de niyeti belli eden sözcükler (ağırlık 2)
const SIGNALS: Record<Category, string[]> = {
  ilac: ["ilaç", "ilac", "eczane", "reçete", "recete", "hap", "şurup", "surup"],
  pazar: ["pazar", "manav", "market", "bakkal", "fırın", "firin", "alışveriş", "alisveris"],
  poset: ["poşet", "poset", "ağır", "agir", "kargo", "koli", "damacana", "paket", "taşı", "tasi"],
  dijital: ["telefon", "mhrs", "e-devlet", "edevlet", "e devlet", "randevu", "whatsapp", "görüntülü", "şifre", "sifre", "uygulama", "internet", "tablet"],
  refakat: ["refakat", "eşlik", "eslik", "hastane", "doktor", "yürüyüş", "yuruyus", "sohbet", "götür", "gotur", "yalnız"],
};

const FROM: Record<Place, string> = {
  firin: "Fırından",
  bakkal: "Bakkaldan",
  manav: "Manavdan",
  pazar: "Pazardan",
  eczane: "Eczaneden",
};

/** Esnaf türü eşlemesi (seed'deki kind alanı) */
export const PLACE_KINDS: Record<Place, string[]> = {
  firin: ["Fırın"],
  bakkal: ["Bakkal", "Market", "Manav / pazar", "Semt pazarı"],
  manav: ["Manav / pazar", "Semt pazarı"],
  pazar: ["Semt pazarı", "Manav / pazar"],
  eczane: ["Eczane"],
};

export interface Intent {
  category: Category;
  items: string[];
  place?: Place;
  question: string; // yaşlıya sorulacak onay cümlesi
  title: string; // görevin başlığı
  detail?: string; // görev ayrıntısı (ürün listesi)
}

const listTr = (xs: string[]) => (xs.length <= 1 ? xs.join("") : `${xs.slice(0, -1).join(", ")} ve ${xs.at(-1)}`);
const cap = (s: string) => s.charAt(0).toLocaleUpperCase("tr-TR") + s.slice(1);

const DEFAULT_Q: Record<Category, string> = {
  ilac: "Eczaneden ilacınızı alalım mı?",
  pazar: "Alışverişinizi yapalım mı?",
  poset: "Ağır poşetinizi ya da kargonuzu getirelim mi?",
  dijital: "Telefonunuz için bir genç gelsin mi?",
  refakat: "Size eşlik edecek bir genç gelsin mi?",
};
const DEFAULT_TITLE: Record<Category, string> = {
  ilac: "Eczaneden reçeteli ilaç",
  pazar: "Market alışverişi",
  poset: "Ağır poşet / kargo",
  dijital: "Telefon & e-Devlet yardımı",
  refakat: "Kısa refakat",
};

// Ses tanıma Türkçe harfleri ve ekleri bazen yanlış yazar: harfleri sadeleştir, küçük hatalara tolerans tanı
const ascii = (s: string) =>
  s
    .toLocaleLowerCase("tr-TR")
    .replace(/ç/g, "c")
    .replace(/ğ/g, "g")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ş/g, "s")
    .replace(/ü/g, "u")
    .replace(/â/g, "a")
    .replace(/î/g, "i");

function lev(a: string, b: string) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[a.length][b.length];
}

// Ses tanımanın sık yanlış yazdığı kelimeler → kastedilen ürün (harfsiz yazımla).
// Bu uygulamada kimse "damat" sipariş etmez; "etmek" ise yalnızca yardım/rica gibi fiillerin arkasında değilse ekmektir.
const CORRECTIONS: Record<string, string> = {
  etmek: "ekmek",
  emek: "ekmek",
  ekmet: "ekmek",
  ekmeh: "ekmek",
  ekmekk: "ekmek",
  etmegi: "ekmegi",
  damat: "domates",
  damati: "domates",
  damatlar: "domates",
  damates: "domates",
  domat: "domates",
  domatis: "domates",
  domatez: "domates",
  tomates: "domates",
  domatesi: "domates",
  beynir: "peynir",
  peyner: "peynir",
  peyni: "peynir",
  penir: "peynir",
  beyner: "peynir",
  ayner: "peynir",
  aynir: "peynir",
  feynr: "peynir",
  feynir: "peynir",
  feyner: "peynir",
  fenir: "peynir",
  peynr: "peynir",
  beynr: "peynir",
  peyir: "peynir",
  cai: "cay",
  semit: "simit",
  simid: "simit",
  salata: "salatalik",
  patatez: "patates",
  sagan: "sogan",
  yumurda: "yumurta",
  eczahane: "eczane",
  ezcane: "eczane",
  ilaz: "ilac",
  tansion: "tansiyon",
};
// Bu kelimelerden sonra gelen "etmek" gerçekten fiildir
const VERB_BEFORE = new Set(["yardim", "rica", "tesekkur", "dikkat", "kabul", "devam", "telefon", "dua", "sohbet", "takip", "eslik", "hizmet"]);

function correct(t: string) {
  const ws = t.trim().split(" ");
  return " " + ws.map((w, i) => (CORRECTIONS[w] && !(CORRECTIONS[w].startsWith("ekme") && VERB_BEFORE.has(ws[i - 1] ?? "")) ? CORRECTIONS[w] : w)).join(" ") + " ";
}

// Bir harf farkla ürün adına benzeyen sık kelimeler (etmek ≈ ekmek)
const NOT_FUZZY = new Set(["etmek", "etmem", "etmeyi", "merve", "pazartesi"]);

/** Kök metinde geçiyor mu: birebir, harfsiz ya da (5+ harfli köklerde) tek harf hatasıyla kelime başında */
function hit(t: string, words: string[], stem: string) {
  const a = ascii(stem);
  if (t.includes(a)) return true;
  const core = a.trim();
  if (core.includes(" ")) return false;
  // Ses tanıma kelimeyi bölebilir ("pey nir", "salatal ik"): yan yana iki kelimeyi birleştirip de dene
  const joined = words.slice(0, -1).flatMap((w, i) => (NOT_FUZZY.has(w) || NOT_FUZZY.has(words[i + 1]) ? [] : [w + words[i + 1]]));
  if (core.length >= 4 && joined.some((w) => w.startsWith(core))) return true;
  if (core.length < 5) return false;
  return [...words, ...joined].some((w) => !NOT_FUZZY.has(w) && w.length >= core.length - 1 && lev(w.slice(0, core.length), core) <= 1);
}

export function understand(text: string): Intent | null {
  const t = correct(" " + ascii(text).replace(/[.,!?;:"“”'’]/g, " ").replace(/pazartesi/g, " ").replace(/\s+/g, " ") + " ");
  const words = t.trim().split(" ");
  const found = ITEMS.filter((it) => it.stems.some((s) => hit(t, words, s)));
  const score: Record<Category, number> = { ilac: 0, pazar: 0, poset: 0, dijital: 0, refakat: 0 };
  found.forEach((it) => (score[it.category] += 1));
  (Object.keys(SIGNALS) as Category[]).forEach((c) => {
    if (SIGNALS[c].some((k) => hit(t, words, k))) score[c] += 2;
  });
  // "su" tek başına çok kısa: sadece kelime olarak geçerse ağır taşıma say
  if (/\s(su|suyu|suyum|sular)\s/.test(t)) score.poset += 2;

  const best = (Object.keys(score) as Category[]).reduce((a, b) => (score[b] > score[a] ? b : a), "ilac" as Category);
  if (score[best] === 0) return null;

  const items = found.filter((it) => it.category === best).map((it) => it.name);
  // Yer: söylendiyse o, yoksa ürünlerin çoğunun alındığı yer; karışıksa market
  const said: Place | undefined = /firin/.test(t) ? "firin" : /bakkal|market/.test(t) ? "bakkal" : /manav/.test(t) ? "manav" : /pazar/.test(t) ? "pazar" : undefined;
  const places = [...new Set(found.filter((it) => it.category === best && it.place).map((it) => it.place!))];
  const place: Place | undefined = best === "ilac" ? "eczane" : said ?? (places.length === 1 ? places[0] : places.length > 1 ? "bakkal" : undefined);

  if (best === "pazar" && (items.length || place)) {
    const from = place ? (places.length > 1 && !said ? "Marketten" : FROM[place]) : "";
    const what = items.length ? listTr(items) : "alışverişinizi";
    return {
      category: best,
      items,
      place,
      question: `${from ? from + " " : ""}${what} alalım mı?`.replace(/^./, (c) => c.toLocaleUpperCase("tr-TR")),
      title: items.length ? `${from ? from + " " : ""}${listTr(items)}`.replace(/^./, (c) => c.toLocaleUpperCase("tr-TR")) : DEFAULT_TITLE.pazar,
      detail: items.length ? `Liste: ${items.join(", ")}` : undefined,
    };
  }
  if (best === "ilac" && items.length) {
    return { category: best, items, place, question: items[0].endsWith("ilacı") ? `Eczaneden ${items[0]}nızı alalım mı?` : `Eczaneden ${items[0]} alalım mı?`, title: `Eczaneden ${items[0]}`, detail: `${cap(items[0])}, 1 kutu` };
  }
  return { category: best, items, place, question: DEFAULT_Q[best], title: DEFAULT_TITLE[best] };
}

/** Dokunarak seçilen seçeneklerden aynı yapıda niyet kurar */
export function intentFromPicks(category: Category, picked: string[], dest?: { name: string; kind: "asm" | "hastane" }): Intent {
  if (category === "pazar") {
    const places = [...new Set(picked.map((n) => ITEMS.find((it) => it.name === n)?.place ?? "bakkal"))];
    const place: Place = places.length === 1 ? places[0] : "bakkal";
    const from = places.length > 1 ? "Marketten" : FROM[place];
    return {
      category,
      items: picked,
      place,
      question: `${from} ${listTr(picked)} alalım mı?`,
      title: `${from} ${listTr(picked)}`,
      detail: `Liste: ${picked.join(", ")}`,
    };
  }
  if (category === "ilac") {
    const it = picked[0];
    const recete = it.startsWith("reçete");
    return {
      category,
      items: picked,
      place: "eczane",
      question: recete ? "Eczaneden reçetenizdeki ilaçları alalım mı?" : it.endsWith("ilacı") ? `Eczaneden ${it}nızı alalım mı?` : `Eczaneden ${it} alalım mı?`,
      title: recete ? "Eczaneden reçeteli ilaç" : `Eczaneden ${it}`,
      detail: recete ? "e-Nabız reçetesindeki ilaçlar" : `${cap(it)}, 1 kutu`,
    };
  }
  if (category === "refakat" && dest) {
    return {
      category,
      items: [dest.name],
      question: dest.kind === "asm" ? "Sağlık ocağına birlikte gidelim mi?" : "Hastaneye birlikte gidelim mi?",
      title: `Refakat: ${dest.name}`,
      detail: `Gidilecek yer: ${dest.name}`,
    };
  }
  if (category === "poset") {
    const q: Record<string, string> = {
      "kargo teslim alma": "Kargonuzu getirelim mi?",
      "damacana su": "Damacana su getirelim mi?",
      "ağır market poşeti": "Ağır poşetinizi taşıyalım mı?",
    };
    return { category, items: picked, question: q[picked[0]] ?? DEFAULT_Q.poset, title: cap(picked[0]), detail: cap(picked[0]) };
  }
  if (category === "dijital") {
    return { category, items: picked, question: `${cap(picked[0])} için bir genç gelsin mi?`, title: `${cap(picked[0])} yardımı`, detail: cap(picked[0]) };
  }
  return { category, items: picked, question: DEFAULT_Q[category], title: DEFAULT_TITLE[category] };
}
