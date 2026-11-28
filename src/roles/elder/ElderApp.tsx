import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AlertTriangle, ArrowLeft, BadgeCheck, Check, ChevronRight, LogOut, Mic, Minus, Phone, Plus, ShieldCheck, Volume2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CatIcon } from "@/components/category";
import { Plate } from "@/components/Plate";
import { ELDERS, MERCHANTS } from "@/data/seed";
import type { Category, Task } from "@/data/types";
import { useApp } from "@/store/useApp";
import { listenSmart, say, sayText, stopSpeaking, usesWhisper, type ListenPhase } from "@/lib/voice";
import { onWhisperProgress, preloadWhisper } from "@/lib/stt";
import { PLACE_KINDS, intentFromPicks, understand, type Intent } from "@/lib/intent";
import { DIGITAL, HEALTH, HEAVY, KIND_LABEL, MEDICINE, PICK_TITLE, SHOPPING, fmtQty, type HealthPlace, type Pick } from "@/data/elderPicks";
import { distKm, trDat, trGen } from "@/lib/utils";
import { facePhoto, tierOf } from "@/lib/trust";
import { cn, greeting } from "@/lib/utils";

const ELDER_LABEL: Record<Category, string> = {
  ilac: "İlaç",
  pazar: "Alışveriş",
  dijital: "Telefon yardımı",
  refakat: "Refakat",
  poset: "Ağır poşet, kargo",
};
const ELDER_SUB: Record<Category, string> = {
  ilac: "Eczaneden",
  pazar: "Ekmek, su, süt",
  dijital: "Görüntülü arama, e-Devlet",
  refakat: "Sağlık ocağı, hastane",
  poset: "Koli, kargo, market poşeti",
};
const CONFIRM_Q: Record<Category, string> = {
  ilac: "Eczaneden ilacınızı alalım mı?",
  pazar: "Pazardan alışverişinizi yapalım mı?",
  poset: "Ağır poşetinizi getirelim mi?",
  dijital: "Telefon yardımı için bir genç gelsin mi?",
  refakat: "Size eşlik edecek bir genç gelsin mi?",
};

const ELDER_MAX_ACTIVE = 2;

export default function ElderApp() {
  const neighborhoodId = useApp((s) => s.neighborhoodId);
  const elder = ELDERS.find((e) => e.neighborhoodId === neighborhoodId && e.familyName) ?? ELDERS[0];
  const tasks = useApp((s) => s.tasks);
  const [seen, setSeen] = useState<string[]>([]);
  const [browsing, setBrowsing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  const pendingList = useMemo(
    () => tasks.filter((t) => t.elderId === elder.id && t.status !== "delivered"),
    [tasks, elder.id],
  );

  const deliveredRecent = useMemo(
    () => tasks.find((t) => t.elderId === elder.id && t.status === "delivered" && !seen.includes(t.id) && now - t.updatedAt < 1000 * 60 * 10),
    [tasks, elder.id, seen, now],
  );

  const active = deliveredRecent ?? pendingList.find((t) => t.id === selectedId) ?? pendingList[0];

  return (
    <div className="flex min-h-dvh flex-col bg-bg font-legible text-[20px] leading-snug">
      {active && !(browsing && active.status !== "delivered") ? (
        <Status task={active} onDone={() => setSeen((s) => [...s, active.id])} onHome={() => setBrowsing(true)} />
      ) : (
        <Home
          elderId={elder.id}
          short={elder.short}
          askida={elder.askida}
          family={elder.familyName}
          familyRelation={elder.familyRelation}
          pendingList={pendingList}
          onSelectPending={(id) => {
            setSelectedId(id);
            setBrowsing(false);
          }}
          onCreated={(id) => {
            setSelectedId(id);
            setBrowsing(false);
          }}
        />
      )}
    </div>
  );
}

function Home({
  elderId,
  short,
  askida,
  family,
  familyRelation,
  pendingList,
  onSelectPending,
  onCreated,
}: {
  elderId: string;
  short: string;
  askida: boolean;
  family?: string;
  familyRelation?: string;
  pendingList: Task[];
  onSelectPending: (taskId: string) => void;
  onCreated: (taskId: string) => void;
}) {
  const createTask = useApp((s) => s.createTask);
  const requestCallback = useApp((s) => s.requestCallback);
  const [called, setCalled] = useState(false);
  const [mode, setMode] = useState<"idle" | "listening" | "pick" | "confirm">("idle");
  const [pickedQty, setPickedQty] = useState<Record<string, number>>({});
  const [heard, setHeard] = useState("");
  const [cat, setCat] = useState<Category | null>(null);
  const [hint, setHint] = useState("");
  const stopRef = useRef<() => void>(() => {});
  const [phase, setPhase] = useState<ListenPhase>("listening");
  const [modelPct, setModelPct] = useState<number | null>(null);

  // Whisper kullanılacaksa modeli ekran açılır açılmaz arka planda indir
  useEffect(() => {
    if (!usesWhisper()) return;
    preloadWhisper();
    return onWhisperProgress((p, ready) => setModelPct(ready ? null : p));
  }, []);

  const [intent, setIntent] = useState<Intent | null>(null);

  const atLimit = pendingList.length >= ELDER_MAX_ACTIVE;

  const toConfirm = (c: Category, text: string, it: Intent | null = null) => {
    setCat(c);
    setHeard(text);
    setIntent(it);
    setMode("confirm");
    if (pendingList.some((t) => t.category === c)) {
      sayText("Bu türde açık bir talebiniz zaten var. Yanlışlıkla dokunmadıysanız tekrar onaylayabilirsiniz.");
    } else if (it && it.question !== CONFIRM_Q[c]) {
      sayText(it.question);
    } else {
      say(`onay_${c}` as const);
    }
  };

  const openPick = (c: Category) => {
    if (atLimit) return;
    setCat(c);
    setPickedQty({});
    setHint("");
    setMode("pick");
  };
  const choose = (c: Category, items: string[], dest?: HealthPlace) => toConfirm(c, "", intentFromPicks(c, items, dest));

  const [level, setLevel] = useState(0);

  const startMic = () => {
    stopSpeaking(); // bot konuşuyorsa sussun, sesi kayda karışmasın
    setHint("");
    setHeard("");
    setMode("listening");
    setPhase("listening");
    let latest = "";
    stopRef.current = listenSmart({
      onPhase: setPhase,
      onLevel: setLevel,
      onPartial: (t) => {
        latest = t;
        setHeard(t);
      },
      onFinal: (t) => {
        const text = t || latest;
        if (!text) {
          setMode((m) => (m === "listening" ? "idle" : m));
          setHint("Sesinizi duyamadım. Mikrofona biraz daha yakın, yüksek sesle tekrar deneyin.");
          return;
        }
        const it = understand(text);
        if (it) toConfirm(it.category, text, it);
        else {
          setMode("idle");
          setHint(`“${text}” dediğinizi anladım ama ne istediğinizi çıkaramadım. Aşağıdan seçebilirsiniz.`);
          say("anlamadim");
        }
      },
      onError: (err) => {
        // Sessizce sahte talep açma; yaşlıya ne olduğunu söyle ve seçenek bırak
        setMode("idle");
        console.warn("[Ses tanıma] hata:", err);
        setHint(
          err === "not-allowed"
            ? "Mikrofona izin verilmedi. Adres çubuğundaki kilit simgesinden mikrofona izin verin ya da aşağıdan seçin."
            : err === "no-mic"
              ? "Mikrofon bulunamadı. Aşağıdaki düğmelerden seçebilirsiniz."
              : err === "whisper"
                ? "Ses tanıma yüklenemedi. İnternet bağlantısını kontrol edip tekrar deneyin ya da aşağıdan seçin."
                : "Ses anlaşılamadı. Aşağıdaki düğmelerden seçebilirsiniz.",
        );
      },
    });
  };

  if (mode === "pick" && cat) {
    const me = ELDERS.find((e) => e.id === elderId)!;
    const health = (HEALTH[me.neighborhoodId] ?? [])
      .map((h) => ({ ...h, km: distKm(me.coords, h.coords) }))
      .sort((a, b) => (a.kind === b.kind ? a.km - b.km : a.kind === "asm" ? -1 : 1));
    const singles: Record<Exclude<Category, "pazar" | "refakat">, Pick[]> = { ilac: MEDICINE, dijital: DIGITAL, poset: HEAVY };
    const dist = (km: number) => (km < 1 ? `${Math.max(100, Math.round((km * 1000) / 50) * 50)} m` : `${km.toLocaleString("tr-TR", { maximumFractionDigits: 1 })} km`);
    return (
      <main className="rise flex flex-1 flex-col px-5 pb-8 pt-6">
        <button onClick={() => setMode("idle")} className="press -ml-2 inline-flex min-h-[52px] items-center gap-2 self-start rounded-full px-3 text-[20px] font-semibold text-primary">
          <ArrowLeft className="size-6" /> Geri
        </button>
        <div className="mt-2 flex items-center gap-4">
          <CatIcon c={cat} size="lg" />
          <h1 className="text-[32px] font-bold leading-tight">{PICK_TITLE[cat]}</h1>
        </div>

        {cat === "pazar" && (
          <>
            <p className="mt-2 text-[19px] text-muted">Alınacakları seçin, miktarını ayarlayın.</p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              {SHOPPING.map((o) => {
                const qty = pickedQty[o.id];
                const on = qty !== undefined;
                return (
                  <div
                    key={o.id}
                    className={cn(
                      "flex min-h-[108px] flex-col justify-between rounded-2xl border-2 p-3.5 shadow-card transition-colors",
                      on ? "select-pop border-primary bg-primary-soft text-primary-dark" : "border-line bg-surface",
                    )}
                  >
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() =>
                        setPickedQty((p) => {
                          if (on) {
                            const next = { ...p };
                            delete next[o.id];
                            return next;
                          }
                          return { ...p, [o.id]: o.defaultQty };
                        })
                      }
                      className="press flex w-full items-center justify-between gap-2 text-left text-[22px] font-bold"
                    >
                      <span>{o.label}</span>
                      {on && <Check className="size-6 shrink-0" strokeWidth={3} />}
                    </button>
                    {on ? (
                      <div className="mt-2 flex items-center justify-between gap-1 rounded-xl bg-surface/90 p-1">
                        <button
                          type="button"
                          aria-label={`${o.label} miktarını azalt`}
                          onClick={() =>
                            setPickedQty((p) => {
                              const nextVal = Math.round((qty - o.step) * 10) / 10;
                              if (nextVal <= 0) {
                                const copy = { ...p };
                                delete copy[o.id];
                                return copy;
                              }
                              return { ...p, [o.id]: nextVal };
                            })
                          }
                          className="press grid size-11 place-items-center rounded-lg bg-sunken text-text"
                        >
                          <Minus className="size-5" />
                        </button>
                        <span className="text-[17px] font-bold">{fmtQty(qty, o.unit)}</span>
                        <button
                          type="button"
                          aria-label={`${o.label} miktarını artır`}
                          onClick={() => setPickedQty((p) => ({ ...p, [o.id]: Math.round((qty + o.step) * 10) / 10 }))}
                          className="press grid size-11 place-items-center rounded-lg bg-primary text-white"
                        >
                          <Plus className="size-5" />
                        </button>
                      </div>
                    ) : (
                      <span className="mt-1 text-[16px] text-muted">{fmtQty(o.defaultQty, o.unit)}</span>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="mt-auto pt-6">
              {(() => {
                const selected = SHOPPING.filter((o) => pickedQty[o.id] !== undefined);
                return (
                  <Button
                    size="xl"
                    className="h-[80px] w-full text-[26px]"
                    disabled={!selected.length}
                    onClick={() => choose("pazar", selected.map((o) => `${fmtQty(pickedQty[o.id], o.unit)} ${o.item}`))}
                  >
                    {selected.length ? `Devam (${selected.length})` : "En az 1 ürün seçin"}
                  </Button>
                );
              })()}
            </div>
          </>
        )}

        {cat === "refakat" && (
          <div className="mt-5 grid gap-3">
            {health.map((h) => (
              <button key={h.name} onClick={() => choose("refakat", [h.name], h)} className="press flex min-h-[92px] items-center gap-4 rounded-2xl border border-line bg-surface p-5 text-left shadow-card">
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold uppercase tracking-wide text-primary">{KIND_LABEL[h.kind]}</span>
                  <span className="block text-[22px] font-bold leading-tight">{h.name}</span>
                </span>
                <span className="shrink-0 text-[19px] font-semibold text-muted">{dist(h.km)}</span>
              </button>
            ))}
            <button onClick={() => choose("refakat", ["Parkta yürüyüş"])} className="press flex min-h-[80px] items-center rounded-2xl border border-line bg-surface p-5 text-left text-[22px] font-bold shadow-card">
              Parkta kısa yürüyüş
            </button>
          </div>
        )}

        {cat !== "pazar" && cat !== "refakat" && (
          <div className="mt-5 grid gap-3">
            {singles[cat].map((o) => (
              <button key={o.id} onClick={() => choose(cat, [o.item])} className="press flex min-h-[84px] items-center justify-between gap-3 rounded-2xl border border-line bg-surface px-5 text-left text-[23px] font-bold shadow-card">
                {o.label}
                <ChevronRight className="size-7 shrink-0 text-muted/60" />
              </button>
            ))}
          </div>
        )}
      </main>
    );
  }

  if (mode === "confirm" && cat) {
    const isDuplicate = pendingList.some((t) => t.category === cat);
    return (
      <main className="rise flex flex-1 flex-col px-5 pb-8 pt-10">
        <CatIcon c={cat} size="xl" />
        {heard && !intent?.items.length && <p className="mt-6 text-[20px] italic text-muted">“{heard}”</p>}
        <h1 className="mt-3 text-[32px] font-bold leading-tight">{intent?.question ?? CONFIRM_Q[cat]}</h1>
        {isDuplicate && (
          <div role="alert" className="mt-5 flex items-start gap-3 rounded-2xl border border-accent/30 bg-accent-soft p-5 text-accent-ink">
            <AlertTriangle className="mt-0.5 size-7 shrink-0" />
            <p className="text-[19px]">
              <strong>Bu türde açık bir talebiniz zaten var.</strong> Yanlışlıkla dokunmadıysanız ikinci bir{" "}
              {ELDER_LABEL[cat].toLocaleLowerCase("tr-TR")} talebi daha açabilirsiniz.
            </p>
          </div>
        )}
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-line bg-surface p-5 shadow-card">
          <ShieldCheck className="mt-0.5 size-7 shrink-0 text-primary" />
          <p className="text-[19px]">
            {askida ? (
              <>
                <strong>Bu hizmet size hediye.</strong> Mahalleden bir destekçi karşıladı, ödeme yapmazsınız.
              </>
            ) : (
              <>
                Ödemeyi <strong>{family ? (familyRelation ? `${familyRelation} ${family}` : family) : "aileniz"}</strong> yapıyor. Kapıda para vermezsiniz.
              </>
            )}
          </p>
        </div>
        <div className="mt-auto grid gap-3 pt-8">
          <Button
            size="xl"
            className="h-[84px] text-[26px]"
            onClick={() => {
              const created = createTask(elderId, cat, {
                spoken: heard || undefined,
                title: intent?.title,
                detail: intent?.detail,
                pickupKinds: intent?.place ? PLACE_KINDS[intent.place] : undefined,
              });
              say("alindi");
              setMode("idle");
              onCreated(created.id);
            }}
          >
            <Check className="size-9" strokeWidth={2.6} /> {isDuplicate ? "Evet, ikinci kez istiyorum" : "Evet, istiyorum"}
          </Button>
          <Button size="xl" variant="soft" onClick={() => setMode("idle")}>
            Vazgeç
          </Button>
        </div>
      </main>
    );
  }

  const listening = mode === "listening";
  const pendingBanner = pendingList.length > 0 && (
    <div className="mt-4 grid gap-2.5">
      {pendingList.map((p) => (
        <button key={p.id} onClick={() => onSelectPending(p.id)} className="press flex w-full items-center gap-4 rounded-2xl bg-primary p-4 text-left text-white">
          <CatIcon c={p.category} size="md" className="bg-white/95" />
          <span className="flex-1">
            <span className="block text-[20px] font-bold leading-tight">{p.title}</span>
            <span className="text-[17px] text-white/90">Talebiniz sürüyor, durumu görün</span>
          </span>
          <ChevronRight className="size-7" />
        </button>
      ))}
      {atLimit && (
        <p role="status" className="rounded-2xl border border-accent/25 bg-accent-soft px-4 py-3 text-[18px] text-accent-ink">
          <strong>En fazla {ELDER_MAX_ACTIVE} aktif talebiniz olabilir.</strong> Biri tamamlandığında veya iptal edildiğinde yenisini isteyebilirsiniz.
        </p>
      )}
    </div>
  );

  return (
    <main className="flex flex-1 flex-col px-5 pb-8 pt-6">
      <div className="grid grid-cols-[44px_1fr_44px] items-center">
        <span aria-hidden />
        <h1 className="text-center text-[28px] font-bold leading-tight">
          {greeting()}, {short}
        </h1>
        <Link
          to="/"
          aria-label="Çıkış"
          title="Çıkış"
          className="grid size-11 place-items-center rounded-full text-muted hover:bg-sunken hover:text-text"
        >
          <LogOut className="size-5" />
        </Link>
      </div>
      {pendingBanner}

      <div className="mt-6 flex flex-col items-center">
        <button
          disabled={atLimit}
          onClick={() => (listening ? stopRef.current() : startMic())}
          aria-label={listening ? "Dinlemeyi bitir" : "Konuşmak için dokunun"}
          className={cn(
            "press relative grid size-[208px] place-items-center rounded-full text-white shadow-float ring-[14px] transition-colors disabled:pointer-events-none disabled:opacity-45",
            listening ? "bg-primary-dark ring-primary/25" : "mic-breathe bg-primary ring-primary-soft",
          )}
        >
          {listening && <span className="absolute inset-0 animate-ping rounded-full bg-primary/30 motion-reduce:hidden" />}
          {listening ? (
            phase === "listening" ? (
              // Dalga gerçek sese göre oynar: yaşlı duyulduğunu görür
              <span className="flex h-16 items-center gap-1.5" aria-hidden>
                {[0.55, 0.85, 1, 0.8, 0.5].map((f, i) => (
                  <span
                    key={i}
                    className="w-2.5 rounded-full bg-white transition-[height] duration-75"
                    style={{ height: `${Math.round(14 + Math.min(1, level * 1.6) * 50 * f)}px` }}
                  />
                ))}
              </span>
            ) : (
              <span className="wave flex h-14 items-center gap-1.5" aria-hidden>
                <span className="h-14" />
                <span className="h-14" />
                <span className="h-14" />
                <span className="h-14" />
                <span className="h-14" />
              </span>
            )
          ) : (
            <Mic className="size-20" strokeWidth={2} />
          )}
        </button>
        <p className="mt-6 text-center text-[26px] font-bold">
          {!listening ? "Konuşmak için dokunun" : phase === "listening" ? "Dinliyorum…" : "Anlıyorum…"}
        </p>
        <p className="mt-1 min-h-7 text-center text-[19px] text-muted">
          {!listening
            ? "Ne lazım, söylemeniz yeterli"
            : phase === "loading"
              ? `Ses tanıma hazırlanıyor${modelPct !== null ? ` · %${modelPct}` : ""}`
              : phase === "processing"
                ? "Bir saniye"
                : heard
                  ? `“${heard}”`
                  : "Bitince tekrar dokunun"}
        </p>
      </div>
      {hint && <p className="mt-3 rounded-2xl bg-accent-soft px-4 py-3 text-[18px] text-accent-ink">{hint}</p>}

      <p className="mb-3 mt-8 text-[18px] font-bold text-muted">Ya da seçin</p>
      <div className="grid grid-cols-2 gap-3">
        {(["ilac", "pazar", "dijital", "refakat"] as Category[]).map((c) => (
          <button
            key={c}
            disabled={atLimit}
            onClick={() => openPick(c)}
            className="press flex min-h-[150px] flex-col justify-between rounded-2xl border border-line bg-surface p-5 text-left shadow-card disabled:pointer-events-none disabled:opacity-45"
          >
            <CatIcon c={c} size="lg" />
            <span>
              <span className="block text-[23px] font-bold leading-tight">{ELDER_LABEL[c]}</span>
              <span className="text-[16px] text-muted">{ELDER_SUB[c]}</span>
            </span>
          </button>
        ))}
        <button
          disabled={atLimit}
          onClick={() => openPick("poset")}
          className="press col-span-2 flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 text-left shadow-card disabled:pointer-events-none disabled:opacity-45"
        >
          <CatIcon c="poset" size="lg" />
          <span className="flex-1">
            <span className="block text-[23px] font-bold leading-tight">{ELDER_LABEL.poset}</span>
            <span className="text-[16px] text-muted">{ELDER_SUB.poset}</span>
          </span>
          <ChevronRight className="size-7 text-muted/60" />
        </button>
      </div>

      {family && (
        <button
          onClick={() => {
            requestCallback(elderId);
            setCalled(true);
            sayText(`${family} sizi birazdan arayacak.`);
          }}
          className="press mt-3 flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 text-left shadow-card"
        >
          <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
            {called ? <Check className="size-7" /> : <Phone className="size-7" />}
          </span>
          <span className="flex-1">
            <span className="block text-[23px] font-bold">{called ? `${family} haberdar edildi` : `${family} beni arasın`}</span>
            {called && <span className="text-[17px] text-muted">Birazdan sizi arayacak.</span>}
          </span>
        </button>
      )}
    </main>
  );
}

const elderFamily = (id: string) => {
  const e = ELDERS.find((x) => x.id === id);
  return e?.familyName ? trDat(e.familyName) : "Ailenize";
};

function Status({ task, onDone, onHome }: { task: Task; onDone: () => void; onHome: () => void }) {
  const youths = useApp((s) => s.youths);
  const cancelTask = useApp((s) => s.cancelTask);
  const confirmFace = useApp((s) => s.confirmFace);
  const reportImpostor = useApp((s) => s.reportImpostor);
  const [asking, setAsking] = useState(false);
  const [wrongAsk, setWrongAsk] = useState(false);
  const [reported, setReported] = useState<string | null>(null);
  const canCancel = task.status === "open" || task.status === "accepted";
  const youth = youths.find((y) => y.id === task.youthId);
  const shop = MERCHANTS.find((m) => m.id === task.pickupId);
  const first = youth?.name.split(" ")[0];
  const prev = useRef(task.status);

  useEffect(() => {
    if (prev.current === task.status) return;
    prev.current = task.status;
    if (task.status === "accepted") say("kabul", `${first} geliyor. Kapı kodunuz ${task.doorCode.split("").join(" ")}.`);
    if (task.status === "picked") say("yolda");
    if (task.status === "delivered") say("teslim");
  }, [task.status, first, task.doorCode]);

  const steps = [
    { done: true, text: "Talebiniz alındı" },
    { done: task.status !== "open", text: youth ? `${first} yola çıktı` : "Mahallenin genci aranıyor" },
    ...(shop ? [{ done: task.status === "picked" || task.status === "delivered", text: "Ürününüz alındı" }] : []),
    { done: task.status === "delivered", text: "Kapınızda" },
  ];
  const current = steps.findIndex((s) => !s.done);

  if (reported) {
    return (
      <main className="rise flex flex-1 flex-col items-center px-5 pb-8 pt-14 text-center">
        <div className="grid size-28 place-items-center rounded-full bg-rose-soft text-rose">
          <AlertTriangle className="size-16" strokeWidth={2.4} />
        </div>
        <h1 className="mt-6 text-[34px] font-bold leading-tight">Kapıyı açmayın</h1>
        <p className="mt-3 text-[22px] leading-snug text-muted">
          {trGen(reported)} hesabını kapattık. {elderFamily(task.elderId)} haber verdik.
        </p>
        <p className="mt-6 rounded-2xl border border-line bg-surface p-5 text-left text-[19px] leading-snug">
          Talebiniz başka bir doğrulanmış gence açıldı. Yeni gelen kişinin fotoğrafını burada göreceksiniz.
        </p>
        <a href="tel:155" className="mt-4 flex h-16 w-full items-center justify-center gap-3 rounded-2xl bg-rose text-[21px] font-bold text-white">
          <Phone className="size-7" /> Polisi ara (155)
        </a>
        <Button size="xl" variant="soft" className="mt-auto w-full" onClick={() => setReported(null)}>
          Tamam
        </Button>
      </main>
    );
  }

  if (task.status === "delivered") {
    return (
      <main className="rise flex flex-1 flex-col items-center px-5 pb-8 pt-14 text-center">
        <div className="success-burst grid size-28 place-items-center rounded-full bg-primary-soft text-primary">
          <Check className="pop size-16" strokeWidth={2.6} />
        </div>
        <h1 className="mt-6 text-[34px] font-bold">Teslim edildi</h1>
        <p className="mt-2 text-[22px] text-muted">Geçmiş olsun, iyi günler dileriz.</p>
        <p className="kvkk-seal-in mt-8 flex items-center gap-3 rounded-2xl bg-surface p-5 text-left text-[18px] border border-line">
          <ShieldCheck className="size-7 shrink-0 text-primary" /> Adres bilginiz gencin telefonundan silindi.
        </p>
        <Button size="xl" className="mt-auto w-full" onClick={onDone}>
          Tamam
        </Button>
      </main>
    );
  }

  return (
    <main className="rise flex flex-1 flex-col px-5 pb-8 pt-7">
      <div className="flex items-center gap-4">
        <CatIcon c={task.category} size="lg" />
        <h1 className="text-[28px] font-bold leading-tight">{task.title}</h1>
      </div>

      <ol className="mt-6 rounded-2xl border border-line bg-surface p-5 shadow-card">
        {steps.map((s, i) => (
          <li key={i} className="relative flex items-center gap-4 py-2.5">
            {i < steps.length - 1 && <span className={cn("absolute left-[19px] top-[46px] h-[calc(100%-28px)] w-0.5", s.done ? "bg-primary" : "bg-line")} />}
            <span
              className={cn(
                "relative grid size-10 shrink-0 place-items-center rounded-full",
                s.done ? "bg-primary text-white" : i === current ? "bg-accent-soft text-accent-ink ring-4 ring-accent-soft/60" : "bg-sunken text-muted",
              )}
            >
              {s.done ? <Check className="pop size-6" strokeWidth={2.6} /> : <span className="text-[18px] font-bold">{i + 1}</span>}
            </span>
            <span className={cn("text-[22px]", s.done || i === current ? "font-bold" : "text-muted")}>{s.text}</span>
          </li>
        ))}
      </ol>

      {youth && (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center gap-4">
            <img src={facePhoto(youth)} alt={`${first} fotoğrafı`} className="size-[104px] shrink-0 rounded-2xl object-cover" />
            <div>
              <p className="text-[26px] font-bold leading-tight">{first}</p>
              <p className="flex items-center gap-1.5 text-[17px] text-primary">
                <BadgeCheck className="size-5" /> Kimliği doğrulandı
              </p>
              <p className="text-[16px] text-muted">{tierOf(youth).name} · {youth.completed} yardım</p>
            </div>
          </div>
          {task.faceOk ? (
            <p className="mt-4 flex items-center gap-2 rounded-xl bg-primary-soft px-4 py-3 text-[19px] font-semibold text-primary-dark">
              <Check className="pop size-6" /> Kapıdaki kişiyi doğruladınız
            </p>
          ) : (
            <>
              <p className="mt-4 text-[21px] font-bold">Kapıya gelen kişi bu mu?</p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Button size="lg" className="h-16 text-[20px]" onClick={() => confirmFace(task.id)}>
                  <Check className="size-6" /> Evet, bu
                </Button>
                <Button size="lg" variant="soft" className="h-16 text-[20px] text-rose" onClick={() => setWrongAsk(true)}>
                  <X className="size-6" /> Başkası
                </Button>
              </div>
            </>
          )}
        </div>
      )}
      {youth && (
        <div className="mt-5 flex flex-col items-center gap-3 text-center">
          <p className="text-[19px] text-muted">Kapıyı açmadan bu kodu sorun</p>
          <Plate>{task.doorCode}</Plate>
        </div>
      )}

      <Button
        size="xl"
        variant="soft"
        className="mt-auto"
        onClick={() =>
          sayText(youth ? `${steps.filter((s) => s.done).at(-1)?.text}. Kapı kodunuz ${task.doorCode.split("").join(" ")}.` : "Talebiniz alındı. Mahallenizdeki gençlere haber verdik.")
        }
      >
        <Volume2 className="size-7" /> Sesli oku
      </Button>
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Button size="lg" variant="soft" className="h-16 text-[19px]" onClick={onHome}>
          <ArrowLeft className="size-6" /> Ana ekran
        </Button>
        {canCancel ? (
          <Button size="lg" variant="soft" className="h-16 text-[19px] text-rose" onClick={() => setAsking(true)}>
            <X className="size-6" /> İptal et
          </Button>
        ) : (
          <p className="grid place-items-center text-center text-[16px] text-muted">Ürün alındı, artık iptal edilemez</p>
        )}
      </div>
      {wrongAsk && youth && (
        <div className="fixed inset-0 z-[1000] flex items-end bg-text/40" role="dialog" aria-modal="true" aria-label="Farklı kişi bildir">
          <div className="rise mx-auto w-full max-w-[440px] rounded-t-3xl bg-surface p-6 pb-8">
            <p className="text-[28px] font-bold leading-tight">Kapıdaki kişi fotoğraftaki {first} değil mi?</p>
            <p className="mt-2 text-[19px] text-muted">Kapıyı açmayın. Bu hesabı hemen kapatıp ailenize haber vereceğiz.</p>
            <div className="mt-6 grid gap-3">
              <Button
                size="xl"
                className="bg-rose hover:bg-rose/90"
                onClick={() => {
                  setWrongAsk(false);
                  setReported(first ?? "Genç");
                  reportImpostor(task.id);
                  sayText("Kapıyı açmayın. Ailenize haber verdik.");
                }}
              >
                Evet, başkası geldi
              </Button>
              <Button size="xl" variant="soft" onClick={() => setWrongAsk(false)}>
                Vazgeç
              </Button>
            </div>
          </div>
        </div>
      )}
      {asking && (
        <div className="fixed inset-0 z-[1000] flex items-end bg-text/40" role="dialog" aria-modal="true" aria-label="Talebi iptal et">
          <div className="rise mx-auto w-full max-w-[440px] rounded-t-3xl bg-surface p-6 pb-8">
            <p className="text-[28px] font-bold leading-tight">Talebi iptal edelim mi?</p>
            <p className="mt-2 text-[19px] text-muted">{task.title} isteğiniz kaldırılır. Ücret alınmaz.</p>
            <div className="mt-6 grid gap-3">
              <Button size="xl" className="bg-rose hover:bg-rose/90" onClick={() => cancelTask(task.id)}>
                Evet, iptal et
              </Button>
              <Button size="xl" variant="soft" onClick={() => setAsking(false)}>
                Vazgeç
              </Button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
