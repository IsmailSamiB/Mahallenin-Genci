import type { Category } from "@/data/types";

// ---------- Konuşma tanıma (tr-TR) ----------
type Rec = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }> }) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
};

export function speechSupported() {
  const w = window as unknown as Record<string, unknown>;
  return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
}

export function listen(opts: {
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (err: string) => void;
}) {
  const w = window as unknown as Record<string, new () => Rec>;
  const Ctor = w.SpeechRecognition || w.webkitSpeechRecognition;
  if (!Ctor) {
    opts.onError("unsupported");
    return () => {};
  }
  const rec = new Ctor();
  rec.lang = "tr-TR";
  rec.interimResults = true;
  rec.continuous = false;
  let finalText = "";
  rec.onresult = (e) => {
    let text = "";
    for (let i = 0; i < e.results.length; i++) {
      text += e.results[i][0].transcript;
      if (e.results[i].isFinal) finalText = text;
    }
    opts.onPartial(text);
  };
  rec.onerror = (e) => opts.onError(e.error);
  rec.onend = () => opts.onFinal(finalText);
  rec.start();
  return () => rec.stop();
}

// ---------- Talep sınıflandırma ----------
const KEYWORDS: Record<Category, string[]> = {
  ilac: ["ilaç", "ilac", "eczane", "reçete", "recete", "hap", "tansiyon", "şeker", "insülin"],
  pazar: ["pazar", "manav", "sebze", "meyve", "domates", "ekmek", "market", "alışveriş", "alisveris", "bakkal"],
  poset: ["poşet", "poset", "ağır", "agir", "kargo", "koli", "damacana", "su ", "taşı", "tasi", "paket"],
  dijital: ["telefon", "mhrs", "e-devlet", "edevlet", "devlet", "randevu", "whatsapp", "görüntülü", "şifre", "sifre", "uygulama", "internet", "tablet"],
  refakat: ["refakat", "eşlik", "eslik", "hastane", "doktor", "yürüyüş", "yuruyus", "yalnız", "sohbet", "eşlik et", "götür", "gotur"],
};

export function classify(text: string): Category | null {
  const t = " " + text.toLocaleLowerCase("tr-TR") + " ";
  let best: Category | null = null;
  let score = 0;
  (Object.keys(KEYWORDS) as Category[]).forEach((c) => {
    const s = KEYWORDS[c].reduce((n, k) => n + (t.includes(k) ? 1 : 0), 0);
    if (s > score) {
      score = s;
      best = c;
    }
  });
  return best;
}

export const SAMPLE_SPEECH: Record<Category, string> = {
  ilac: "Evladım eczaneden tansiyon ilacımı alabilir misin?",
  pazar: "Pazardan biraz domates, meyve, ekmek lazım.",
  poset: "Kargom gelmiş, çok ağır, getirebilir misin?",
  dijital: "Telefonuma MHRS'den randevu alamıyorum, yardım eder misin?",
  refakat: "Doktora gideceğim, bana eşlik edebilir misin?",
};

// ---------- Sesli yanıt ----------
// Sabit cümleler Ahenk TTS (ozgurguler/ahenk-tts-tr, CC BY 4.0) ile önceden üretilip
// public/audio/<anahtar>.mp3 olarak eklenir. Dosya yoksa cihazın Türkçe sesi kullanılır.
export const PHRASES = {
  hosgeldin: "Hoş geldiniz. Neye ihtiyacınız var? Mikrofona dokunup söyleyin.",
  dinliyorum: "Dinliyorum.",
  anlamadim: "Kusura bakmayın, anlayamadım. Aşağıdaki büyük düğmelerden birini seçebilirsiniz.",
  onay_ilac: "Eczaneden ilacınızı alalım mı?",
  onay_pazar: "Pazardan alışverişinizi yapalım mı?",
  onay_poset: "Ağır poşetinizi ya da kargonuzu getirelim mi?",
  onay_dijital: "Telefonunuz için bir genç gelsin mi?",
  onay_refakat: "Size eşlik edecek bir genç gelsin mi?",
  alindi: "Talebiniz alındı. Mahallenizdeki gençlere haber verdik.",
  kabul: "Mahallenin genci yola çıktı. Kapıyı açmadan önce yüzünü ve kodu kontrol edin.",
  yolda: "Siparişiniz alındı, kapınıza geliyor.",
  teslim: "Teslim edildi. Geçmiş olsun, iyi günler dileriz.",
  askida: "Bu hizmet size hediye. Mahalleden bir destekçi karşıladı.",
} as const;
export type PhraseKey = keyof typeof PHRASES;

let current: HTMLAudioElement | null = null;

// Demo sahnesi: telefon öne çıkmadıkça sessiz kalır, söylenecek son cümle bekletilir
type VoiceWin = Window & {
  __mgMuted?: boolean;
  __mgPending?: () => void;
  __mgMute?: () => void;
  __mgUnmute?: () => void;
  __mgSay?: (k: PhraseKey) => void;
};
const vw = window as VoiceWin;
if (window.self !== window.top) vw.__mgMuted = true;
function stopAll() {
  current?.pause();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}
vw.__mgMute = () => {
  vw.__mgMuted = true;
  stopAll();
};
vw.__mgUnmute = () => {
  vw.__mgMuted = false;
  const p = vw.__mgPending;
  vw.__mgPending = undefined;
  p?.();
};
vw.__mgSay = (k) => say(k);

function synth(text: string) {
  if (!("speechSynthesis" in window)) return;
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "tr-TR";
  u.rate = 0.9;
  const tr = window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("tr"));
  if (tr) u.voice = tr;
  window.speechSynthesis.speak(u);
}

export function say(key: PhraseKey, extra?: string) {
  if (vw.__mgMuted) {
    vw.__mgPending = () => say(key, extra);
    return;
  }
  current?.pause();
  const audio = new Audio(`${import.meta.env.BASE_URL}audio/${key}.mp3`);
  current = audio;
  audio
    .play()
    .then(() => {
      if (extra) audio.onended = () => synth(extra);
    })
    .catch(() => synth(extra ? `${PHRASES[key]} ${extra}` : PHRASES[key]));
}

export function sayText(text: string) {
  if (vw.__mgMuted) {
    vw.__mgPending = () => sayText(text);
    return;
  }
  synth(text);
}
