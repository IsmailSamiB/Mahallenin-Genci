import type { Category } from "@/data/types";
import { MIC, listenWhisper, startMeter } from "@/lib/stt";
import { understand } from "@/lib/intent";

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
  // Sürekli dinle: yaşlılar cümle ortasında duraklar; ilk duraklamada kesilmesin.
  // Son sözden 2,2 sn sonra (hiç konuşmazsa 8 sn) ya da en fazla 15 sn'de biz bitiririz.
  rec.continuous = true;
  let finalText = "";
  let latest = "";
  let lastHeard = Date.now();
  const started = Date.now();
  rec.onresult = (e) => {
    let text = "";
    let fin = "";
    for (let i = 0; i < e.results.length; i++) {
      text += e.results[i][0].transcript;
      if (e.results[i].isFinal) fin = text;
    }
    finalText = fin;
    latest = text;
    lastHeard = Date.now();
    opts.onPartial(text);
  };
  const timer = setInterval(() => {
    const now = Date.now();
    const quiet = latest ? now - lastHeard > 2200 : now - started > 8000;
    if (quiet || now - started > 15000) rec.stop();
  }, 250);
  let failed = false;
  rec.onerror = (e) => {
    failed = true;
    opts.onError(e.error);
  };
  rec.onend = () => {
    clearInterval(timer);
    if (!failed) opts.onFinal(finalText || latest);
  };
  rec.start();
  return () => rec.stop();
}

// ---------- Karma dinleme: tarayıcı tanıması varsa o, yoksa cihaz içi Whisper ----------
export type ListenPhase = "listening" | "loading" | "processing";
let whisperOnly = false;

/** Brave ve Android WebView tarayıcı tanımasını sunmaz ya da ağ hatası verir */
export function usesWhisper() {
  const nav = navigator as Navigator & { brave?: unknown };
  return whisperOnly || !speechSupported() || Boolean(nav.brave);
}

export function listenSmart(opts: {
  onPhase: (p: ListenPhase) => void;
  onPartial: (text: string) => void;
  onFinal: (text: string) => void;
  onError: (err: string) => void;
  onLevel?: (level: number) => void;
}) {
  let stop: () => void = () => {};
  let stopMeter: () => void = () => {};
  const viaWhisper = () => {
    stopMeter();
    stop = listenWhisper({ onPhase: opts.onPhase, onFinal: opts.onFinal, onError: opts.onError, onLevel: opts.onLevel });
  };
  if (usesWhisper()) {
    viaWhisper();
  } else {
    opts.onPhase("listening");
    // Tarayıcı tanıması ses seviyesini vermez: ekrandaki dalga için ayrı bir ölçer aç
    if (opts.onLevel) {
      const onLevel = opts.onLevel;
      navigator.mediaDevices
        ?.getUserMedia({ audio: MIC })
        .then((stream) => {
          const off = startMeter(stream, onLevel);
          stopMeter = () => {
            off();
            stream.getTracks().forEach((t) => t.stop());
            onLevel(0);
          };
        })
        .catch(() => {});
    }
    let heardSomething = false;
    stop = listen({
      onPartial: (t) => {
        heardSomething = true;
        opts.onPartial(t);
      },
      onFinal: (t) => {
        stopMeter();
        opts.onFinal(t);
      },
      onError: (err) => {
        // İzin reddi gerçek hatadır; ağ/servis hatasında Whisper'a geç ve bir daha deneme
        if (!heardSomething && (err === "network" || err === "service-not-allowed" || err === "language-not-supported")) {
          whisperOnly = true;
          viaWhisper();
        } else {
          stopMeter();
          opts.onError(err);
        }
      },
    });
  }
  return () => {
    stopMeter();
    stop();
  };
}

// ---------- Talep sınıflandırma ----------
/** Eski arayüz: kategoriyi intent.ts'teki anlayıcıdan alır */
export function classify(text: string): Category | null {
  return understand(text)?.category ?? null;
}

export const SAMPLE_SPEECH: Record<Category, string> = {
  ilac: "Evladım eczaneden tansiyon ilacımı alabilir misin?",
  pazar: "Pazardan biraz domates, meyve, ekmek lazım.",
  poset: "Kargom gelmiş, çok ağır, getirebilir misin?",
  dijital: "Torunumla görüntülü konuşamıyorum, telefonuma yardım eder misin?",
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
/** Botun konuşmasını hemen kes (yaşlı mikrofona dokununca) */
export function stopSpeaking() {
  vw.__mgPending = undefined;
  stopAll();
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
