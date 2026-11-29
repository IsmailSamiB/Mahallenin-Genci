import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ChevronLeft, ChevronRight, HandHeart, Maximize2, Minimize2, RotateCcw, Store } from "lucide-react";
import { ELDERS, NEIGHBORHOODS } from "@/data/seed";
import { useApp } from "@/store/useApp";
import { cn, distKm, trGen } from "@/lib/utils";
import { orderTour } from "@/lib/route";
import { canTake } from "@/lib/trust";

type Who = 0 | 1 | 2; // 0 yaşlı · 1 genç · 2 aile

const LABELS = ["Yaşlı birey", "Mahalle genci", "Uzaktaki aile"];

type Act = "create" | "accept" | "pick" | "deliver";

interface Step {
  title: (n: { elder: string; youth: string; family: string }) => string;
  sub: (n: { elder: string; youth: string; family: string }) => string;
  active: Who | null;
  act?: Act; // bu adımda verinin nasıl değiştiği
  beam?: { from: Who; to: Who[] };
  youthTab: "ana" | "gorev" | "tur" | "cuzdan";
  fis?: boolean; // ailede teslimat fişini aç
  focus?: string; // yaşlı telefonunda bu yazının olduğu yere kaydır
}

// Sahne soldan sağa akar: yaşlı → genç → aile, sonra tekrar baştan
const STEPS: Step[] = [
  { title: () => "Üç ekran, tek mahalle", sub: () => "Yaşlı, mahalle genci ve uzaktaki aile aynı anda, canlı.", active: null, youthTab: "ana" },
  { title: ({ elder }) => `${elder} sesle istiyor`, sub: () => "“Evladım, tansiyon ilacımı alabilir misin?” Form yok, tek dokunuş.", active: 0, act: "create", beam: { from: 0, to: [1, 2] }, youthTab: "ana" },
  { title: ({ youth }) => `${trGen(youth)} telefonuna düştü`, sub: () => "Yürüme mesafesindeki işler tek turda birleşiyor.", active: 1, youthTab: "gorev" },
  { title: ({ family }) => `${family} anında haberdar`, sub: () => "Uzaktaki aile talebi aynı saniyede görüyor.", active: 2, youthTab: "gorev" },
  { title: ({ youth }) => `${youth} turu kabul ediyor`, sub: () => "Yakındaki işler tek turda. Açık adres ve reçete ancak şimdi, sadece ona görünür.", active: 1, act: "accept", beam: { from: 1, to: [0, 2] }, youthTab: "tur" },
  { title: ({ elder }) => `${elder} kimin geleceğini biliyor`, sub: () => "Doğrulanmış gencin yüzü ve kapı kodu ekranında.", active: 0, youthTab: "tur", focus: "Kapıya gelen kişi bu mu?" },
  { title: () => "Eczaneden alındı, yolda", sub: ({ family }) => `${family} rotanın aktığını ve gencin konumunu canlı haritada izliyor.`, active: 2, act: "pick", beam: { from: 1, to: [2] }, youthTab: "tur" },
  { title: ({ youth }) => `${youth} kapıda teslim ediyor`, sub: () => "Kapı kodu söylenir; açık adres ve reçete gencin ekranından anında silinir.", active: 1, act: "deliver", beam: { from: 1, to: [0, 2] }, youthTab: "tur" },
  { title: ({ family }) => `${family} fişi görüyor`, sub: () => "Eczane fişi yazar kasadan çıkar gibi düşer. Ödeme sanal kartla, nakit yok.", active: 2, youthTab: "tur", fis: true },
  { title: ({ elder }) => `${elder} için iş tamam`, sub: () => "Adres ve reçete gencin telefonundan silindi; yaşlıya da bildirildi.", active: 0, youthTab: "tur", fis: true },
  { title: ({ youth }) => `${youth} kazandı`, sub: () => "Kazancı hemen hesabında; turda sıradaki komşu bekliyor.", active: 1, youthTab: "ana", fis: true },
  { title: () => "Herkes kazanır", sub: () => "Yaşlı yalnız değil, genç kazanıyor, aile içi rahat, esnaf görünür.", active: null, youthTab: "ana", fis: true },
];

// Telefon içeriği bu boyutta çizilir, ekrana sığacak kadar küçültülür
const PHONE_W = 364;
const PHONE_H = 764;
const usePhoneScale = (chrome: number) => {
  const calc = () => Math.max(0.45, Math.min(1, (window.innerHeight - chrome - 16) / PHONE_H));
  const [scale, setScale] = useState(calc);
  useEffect(() => {
    const on = () => setScale(calc());
    on();
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, [chrome]);
  return scale;
};

const SPEECH = "Evladım eczaneden tansiyon ilacımı alabilir misin?";

/** Jüri için: üç rol aynı anda, canlı senkron (aynı localStorage) + klavyeyle ilerleyen hikâye */
export default function Demo() {
  const reset = useApp((s) => s.reset);
  const nb = useApp((s) => s.neighborhoodId);
  const pool = useApp((s) => s.pool);
  const youthName = useApp((s) => s.youths.find((y) => y.neighborhoodId === s.neighborhoodId)?.name.split(" ")[0] ?? "Genç");
  const elder = ELDERS.find((e) => e.neighborhoodId === nb && e.familyName) ?? ELDERS[0];
  const names = { elder: elder.short, youth: youthName, family: elder.familyName ?? "Aile" };

  const [seq, setSeq] = useState(0);
  const [step, setStep] = useState(0);
  const [beamKey, setBeamKey] = useState(0);
  const [present, setPresent] = useState(true); // sayfa doğrudan sunum modunda açılır
  const fsTried = useRef(false);
  const taskId = useRef<string | null>(null);
  const base = window.location.href.split("#")[0];

  const youthFrame = useRef<HTMLIFrameElement | null>(null);

  /** Teslimatı gencin telefonunda gerçekten "dokunarak" yapar: KVKK silinme animasyonu jüriye görünsün.
   *  Bir düğme bulunamazsa teslimatı doğrudan kaydeder. */
  const driveDeliver = useCallback((id: string, elderName: string) => {
    const find = (text: string) => {
      const doc = youthFrame.current?.contentDocument;
      // Turda birden çok durak var: teslim düğmesini yalnızca bu yaşlının durağında ara
      const stop = [...(doc?.querySelectorAll("li") ?? [])].find((li) => li.textContent?.includes(elderName));
      const scope: ParentNode | null | undefined = text.startsWith("Kapıdayım") ? stop : doc;
      return [...(scope?.querySelectorAll("button") ?? [])].find((b) => b.textContent?.includes(text)) as HTMLButtonElement | undefined;
    };
    const waitClick = (text: string, ms: number) =>
      new Promise<boolean>((done) => {
        const until = performance.now() + ms;
        const tick = () => {
          const b = find(text);
          if (b && !b.disabled) {
            b.click();
            return done(true);
          }
          if (performance.now() > until) return done(false);
          setTimeout(tick, 120);
        };
        tick();
      });
    const fallback = () => {
      const s = useApp.getState();
      if (s.tasks.find((t) => t.id === id)?.status !== "delivered") s.deliver(id);
    };
    (async () => {
      await new Promise((r) => setTimeout(r, 700)); // telefon öne gelsin
      if (!(await waitClick("Kapıdayım, teslim et", 2500))) return fallback();
      await new Promise((r) => setTimeout(r, 900)); // kapı kodu ekranda okunsun
      if (!(await waitClick("Teslimatı tamamla", 2000))) return fallback();
      setTimeout(fallback, 3500); // silinme animasyonu sonrası güvence
    })();
  }, []);

  /** Tek bir adımın veri değişikliği; iframe'ler storage olayıyla kendiliğinden güncellenir */
  const apply = useCallback(
    (k: number, live = false) => {
      const act = STEPS[k].act;
      if (!act) return;
      const s = useApp.getState();
      const youth = s.youths.find((y) => y.neighborhoodId === s.neighborhoodId);
      if (act === "create") taskId.current = s.createTask(elder.id, "ilac", { spoken: SPEECH }).id;
      const id = taskId.current;
      if (!id || !youth) return;
      if (act === "accept") {
        // Görevler ekranında gördüğü turun tamamını kabul eder (aynı sıra, aynı tutarlar)
        const near = s.tasks.filter(
          (t) => t.status === "open" && t.neighborhoodId === youth.neighborhoodId && canTake(youth, t.category) &&
            distKm(youth.coords, ELDERS.find((e) => e.id === t.elderId)!.coords) <= (youth.radiusKm ?? 1),
        );
        const tour = orderTour(near.slice(0, 4), youth.coords).map((t) => t.id);
        s.acceptTour(youth.id, tour.includes(id) ? tour : [id, ...tour]);
      }
      if (act === "pick") s.markPicked(id);
      if (act === "deliver") {
        if (live) driveDeliver(id, elder.short);
        else s.deliver(id);
      }
    },
    [elder.id, elder.short, driveDeliver],
  );

  const restart = useCallback((nbId?: string) => {
    reset();
    useApp.getState().setNeighborhood(nbId ?? nb);
    taskId.current = null;
    setSeq((n) => n + 1);
  }, [reset, nb]);

  // Sayfa açılınca önceki denemeden kalan veriyle başlamasın
  const fresh = useRef(false);
  useEffect(() => {
    if (fresh.current) return;
    fresh.current = true;
    restart();
  }, [restart]);

  const last = STEPS.length - 1;
  const [endHint, setEndHint] = useState(false);

  const goTo = useCallback(
    (next: number) => {
      if (next > last) {
        setEndHint(true);
        return;
      }
      next = Math.max(0, next);
      setEndHint(false);
      if (next === step) return;
      if (next === step + 1) {
        if (next === 1) restart();
        apply(next, true);
      } else {
        // geri ya da atlama: temiz başla, adımları baştan oynat
        restart();
        for (let k = 1; k <= next; k++) apply(k);
      }
      setStep(next);
      if (STEPS[next].beam && next > step) setBeamKey((n) => n + 1);
    },
    [step, apply, restart, last],
  );

  const togglePresent = useCallback(() => {
    if (present) {
      if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
    } else {
      document.documentElement.requestFullscreen?.().catch(() => {});
    }
    setPresent((p) => !p);
  }, [present]);

  // Tarayıcı tam ekranı ancak bir dokunuş/tuşla açar: ilk etkileşimde bir kez dene
  const firstGesture = useCallback(() => {
    if (fsTried.current || !present || document.fullscreenElement) return;
    fsTried.current = true;
    document.documentElement.requestFullscreen?.().catch(() => {});
  }, [present]);

  // Klavye ve sunum kumandası (PageDown/PageUp) ile ilerleme
  const onKey = useCallback(
    (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null;
      if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
      if (e.key !== "f" && e.key !== "F") firstGesture();
      const nbKey = ["1", "2", "3"].indexOf(e.key);
      if (nbKey >= 0 && NEIGHBORHOODS[nbKey]) {
        restart(NEIGHBORHOODS[nbKey].id);
        setStep(0);
        return;
      }
      if (["ArrowRight", "PageDown", " "].includes(e.key)) {
        e.preventDefault();
        goTo(step + 1);
      } else if (["ArrowLeft", "PageUp"].includes(e.key)) {
        e.preventDefault();
        goTo(step - 1);
      } else if (e.key === "f" || e.key === "F") {
        togglePresent();
      } else if (e.key === "Home") {
        goTo(0);
      }
    },
    [goTo, step, togglePresent, firstGesture, restart],
  );

  const keyRef = useRef(onKey);
  useEffect(() => {
    keyRef.current = onKey;
  }, [onKey]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => keyRef.current(e);
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, []);

  // Odak bir telefondayken de tuşlar çalışsın
  const hookFrame = (f: HTMLIFrameElement | null) => {
    const w = f?.contentWindow as (Window & { __mgKeys?: boolean }) | null | undefined;
    if (!w || w.__mgKeys) return;
    w.__mgKeys = true;
    w.addEventListener("keydown", (e) => keyRef.current(e));
  };

  const handleReset = () => {
    if (!window.confirm("Tüm demo verileri sıfırlansın mı?")) return;
    restart();
    setStep(0);
  };

  const cur = STEPS[step];

  // Sesli yanıt sadece yaşlının telefonu öndeyken çalışır
  const elderFrame = useRef<HTMLIFrameElement | null>(null);
  const voiceState = useRef({ step, seq, said: "" });
  voiceState.current.step = step;
  voiceState.current.seq = seq;
  const syncVoice = useCallback((fromLoad: boolean) => {
    const w = elderFrame.current?.contentWindow as (Window & { __mgMute?: () => void; __mgUnmute?: () => void; __mgSay?: (k: string) => void }) | null;
    if (!w?.__mgMute) return;
    const { step: k, seq: q } = voiceState.current;
    if (STEPS[k].active !== 0) return w.__mgMute();
    w.__mgUnmute?.();
    const tag = `${q}-${k}`;
    if (fromLoad && STEPS[k].act === "create" && voiceState.current.said !== tag) {
      voiceState.current.said = tag;
      setTimeout(() => w.__mgSay?.("alindi"), 500);
    }
  }, []);
  useEffect(() => {
    syncVoice(false);
  }, [step, syncVoice]);

  // Güvenlik anında yaşlının telefonu "Gelen kişi bu mu?" sorusuna kayar
  useEffect(() => {
    const t = setTimeout(() => {
      const w = elderFrame.current?.contentWindow;
      if (!w) return;
      const text = STEPS[step].focus;
      const el = text ? [...w.document.querySelectorAll("p")].find((p) => p.textContent === text) : null;
      w.scrollTo({ top: el ? el.getBoundingClientRect().top + w.scrollY - 330 : 0, behavior: "smooth" });
    }, 700);
    return () => clearTimeout(t);
  }, [step, seq]);

  const scale = usePhoneScale(present ? 220 : 270);

  const frames = [
    { hash: "#/yasli", label: "1. Yaşlı birey · sesle iste" },
    { hash: `#/genc?demo=1&tab=${cur.youthTab}`, label: "2. Mahalle genci · turu al ve teslim et" },
    { hash: cur.fis && taskId.current ? `#/aile?fis=${taskId.current}` : "#/aile", label: "3. Uzaktaki aile · canlı harita ve fiş" },
  ];

  return (
    <div className={cn("min-h-dvh bg-sunken px-4 py-4 xl:px-6", present && "py-5")} onPointerDown={firstGesture}>
      {!present && (
        <header className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2.5">
          <Link to="/" className="inline-flex min-h-[40px] items-center gap-2 font-semibold hover:text-primary">
            <ArrowLeft className="size-4" /> Mahallenin Genci · Canlı Senkron Sahne
          </Link>

          <div className="flex flex-wrap items-center gap-1.5">
            {NEIGHBORHOODS.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  restart(n.id);
                  setStep(0);
                }}
                className={cn(
                  "min-h-[38px] rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                  nb === n.id ? "bg-primary text-white" : "border border-line bg-surface text-text hover:bg-bg",
                )}
              >
                {n.district} · {n.name.split(" ·")[0]}
              </button>
            ))}
            <Link to="/havuz" className="ml-1 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent-ink">
              <HandHeart className="size-4" /> Hediye ({pool.balance})
            </Link>
            <Link to="/esnaf" className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-green-soft px-3 py-1.5 text-sm font-semibold text-green">
              <Store className="size-4" /> Esnaf
            </Link>
            <button onClick={handleReset} className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold hover:bg-bg">
              <RotateCcw className="size-4" /> Demoyu sıfırla
            </button>
          </div>
        </header>
      )}

      {/* Hikâye çubuğu: perdede okunacak başlık */}
      <section className={cn("mx-auto flex max-w-[1280px] items-center gap-4", present ? "mt-0" : "mt-3")} aria-live="polite">
        <button
          onClick={() => goTo(step - 1)}
          disabled={step === 0}
          aria-label="Önceki adım"
          className="grid size-11 shrink-0 place-items-center rounded-full border border-line bg-surface text-text disabled:opacity-30"
        >
          <ChevronLeft className="size-5" />
        </button>

        <div className="min-w-0 flex-1 text-center">
          <div className="flex items-center justify-center gap-1.5" aria-hidden>
            {STEPS.map((_, i) => (
              <span key={i} className={cn("h-1.5 rounded-full transition-all duration-500", i === step ? "w-8 bg-primary" : i < step ? "w-3 bg-primary/50" : "w-3 bg-line")} />
            ))}
          </div>
          <h1 key={`t${step}`} className={cn("demo-caption mt-2 font-bold leading-tight tracking-tight", present ? "text-[36px]" : "text-[24px]")}>
            {cur.title(names)}
          </h1>
          <p key={`s${step}`} className={cn("demo-caption mx-auto mt-1 max-w-[760px] text-muted", present ? "text-[20px]" : "text-[15px]")}>
            {endHint ? "Sunum bitti. Başa dönmek için ↻ düğmesine ya da Home tuşuna basın." : cur.sub(names)}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <span className="w-12 text-right text-[13px] font-semibold tabular-nums text-muted">
            {step + 1}/{STEPS.length}
          </span>
          {step === last ? (
            <button onClick={() => goTo(0)} aria-label="Başa dön" className="grid size-11 place-items-center rounded-full bg-primary text-white">
              <RotateCcw className="size-5" />
            </button>
          ) : (
            <button onClick={() => goTo(step + 1)} aria-label="Sonraki adım" className="grid size-11 place-items-center rounded-full bg-primary text-white">
              <ChevronRight className="size-5" />
            </button>
          )}
          <button onClick={togglePresent} aria-label={present ? "Sunum modundan çık" : "Sunum modu"} className="grid size-11 place-items-center rounded-full border border-line bg-surface text-text">
            {present ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
          </button>
        </div>
      </section>

      <div className={cn("relative mx-auto max-w-[1280px]", present ? "mt-6" : "mt-10")}>
        {/* Telefonlar arası senkron ışığı */}
        {cur.beam && step > 0 && (
          <div key={beamKey} className="pointer-events-none absolute inset-x-0 -top-3 z-10 hidden lg:block motion-reduce:hidden" aria-hidden>
            {cur.beam.to.map((to) => {
              const x = (w: Who) => `${(w * 2 + 1) * (100 / 6)}%`;
              const a = Math.min(cur.beam!.from, to);
              const b = Math.max(cur.beam!.from, to);
              return (
                <div key={to}>
                  <span className="beam-line" style={{ left: x(a as Who), width: `${(b - a) * (100 / 3)}%` }} />
                  <span className="beam-dot" style={{ ["--from" as string]: x(cur.beam!.from), ["--to" as string]: x(to) }} />
                </div>
              );
            })}
          </div>
        )}

        {cur.active !== null && (
          <div
            aria-hidden
            className="pointer-events-none absolute inset-y-0 hidden w-1/3 transition-[left] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)] lg:block"
            style={{ left: `${cur.active * (100 / 3)}%`, background: "radial-gradient(closest-side, rgb(31 122 77 / 0.18), transparent)" }}
          />
        )}
        <div className="grid grid-cols-1 justify-items-center gap-4 lg:grid-cols-3 xl:gap-5">
          {frames.map((f, i) => {
            const on = cur.active === i;
            const dim = cur.active !== null && !on;
            return (
              <figure
                key={f.label}
                className={cn(
                  "flex w-full max-w-[380px] flex-col items-center gap-2 transition-[transform,opacity,filter] duration-700 ease-[cubic-bezier(0.2,0.8,0.2,1)]",
                  on && "relative z-10 -translate-y-2 scale-[1.06]",
                  dim && "scale-[0.9] opacity-30 blur-[2px] grayscale",
                )}
              >
                <div
                  style={{ width: PHONE_W * scale + 16, height: PHONE_H * scale + 16 }}
                  className={cn(
                    "box-border overflow-hidden rounded-[40px] border-[8px] border-text bg-text shadow-float transition-shadow duration-500",
                    on && "border-primary shadow-[0_0_0_6px_rgb(31_122_77/0.25),0_0_70px_10px_rgb(31_122_77/0.35),0_30px_60px_-20px_rgb(27_29_34/0.5)]",
                  )}
                >
                  <iframe
                    key={`${nb}-${seq}`}
                    ref={(el) => {
                      hookFrame(el);
                      if (i === 0) elderFrame.current = el;
                      if (i === 1) youthFrame.current = el;
                    }}
                    onLoad={(e) => {
                      hookFrame(e.currentTarget);
                      if (i === 0) syncVoice(true);
                    }}
                    title={f.label}
                    src={base + f.hash}
                    style={{ width: PHONE_W, height: PHONE_H, transform: `scale(${scale})`, transformOrigin: "top left" }}
                    className="block max-w-none rounded-[32px] bg-bg"
                    allow="microphone; camera"
                  />
                </div>
                <figcaption className={cn("font-semibold transition-colors", on ? "text-primary" : "text-muted", present ? "text-[15px]" : "text-xs")}>
                  {present ? LABELS[i] : f.label}
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>

      <p className={cn("mx-auto mt-3 max-w-[1280px] text-center text-[12px] text-muted", present && "opacity-40")}>
        → / boşluk: ileri · ←: geri · 1 2 3: mahalle · F: seçenekleri {present ? "göster" : "gizle"} · Sunum kumandası da çalışır
      </p>
    </div>
  );
}

