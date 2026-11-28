import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, BadgeCheck, Check, ChevronRight, LogOut, Mic, Phone, ShieldCheck, Volume2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CatIcon } from "@/components/category";
import { Plate } from "@/components/Plate";
import { ELDERS, MERCHANTS } from "@/data/seed";
import type { Category, Task } from "@/data/types";
import { useApp } from "@/store/useApp";
import { classify, listen, say, sayText } from "@/lib/voice";
import { cn, greeting } from "@/lib/utils";

const ELDER_LABEL: Record<Category, string> = {
  ilac: "İlaç",
  pazar: "Pazar",
  dijital: "Telefon yardımı",
  refakat: "Refakat",
  poset: "Ağır poşet, kargo",
};
const ELDER_SUB: Record<Category, string> = {
  ilac: "Eczaneden",
  pazar: "Manav, pazar",
  dijital: "MHRS, e-Devlet",
  refakat: "Doktora, yürüyüşe",
  poset: "Su, koli, damacana",
};
const CONFIRM_Q: Record<Category, string> = {
  ilac: "Eczaneden ilacınızı alalım mı?",
  pazar: "Pazardan alışverişinizi yapalım mı?",
  poset: "Ağır poşetinizi getirelim mi?",
  dijital: "Telefon yardımı için bir genç gelsin mi?",
  refakat: "Size eşlik edecek bir genç gelsin mi?",
};

export default function ElderApp() {
  const neighborhoodId = useApp((s) => s.neighborhoodId);
  const elder = ELDERS.find((e) => e.neighborhoodId === neighborhoodId && e.familyName) ?? ELDERS[0];
  const tasks = useApp((s) => s.tasks);
  const [seen, setSeen] = useState<string[]>([]);
  const [browsing, setBrowsing] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  const active = useMemo(
    () => tasks.find((t) => t.elderId === elder.id && (t.status !== "delivered" || (!seen.includes(t.id) && now - t.updatedAt < 1000 * 60 * 10))),
    [tasks, elder.id, seen, now],
  );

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
          pending={active && active.status !== "delivered" ? active : undefined}
          onPending={() => setBrowsing(false)}
          onCreated={() => setBrowsing(false)}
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
  pending,
  onPending,
  onCreated,
}: {
  elderId: string;
  short: string;
  askida: boolean;
  family?: string;
  familyRelation?: string;
  pending?: Task;
  onPending: () => void;
  onCreated: () => void;
}) {
  const createTask = useApp((s) => s.createTask);
  const requestCallback = useApp((s) => s.requestCallback);
  const [called, setCalled] = useState(false);
  const [mode, setMode] = useState<"idle" | "listening" | "confirm">("idle");
  const [heard, setHeard] = useState("");
  const [cat, setCat] = useState<Category | null>(null);
  const [hint, setHint] = useState("");
  const stopRef = useRef<() => void>(() => {});

  const toConfirm = (c: Category, text: string) => {
    setCat(c);
    setHeard(text);
    setMode("confirm");
    say(`onay_${c}` as const);
  };

  const startMic = () => {
    setHint("");
    setHeard("");
    setMode("listening");
    let latest = "";
    stopRef.current = listen({
      onPartial: (t) => {
        latest = t;
        setHeard(t);
      },
      onFinal: (t) => {
        const text = t || latest;
        if (!text) return setMode((m) => (m === "listening" ? "idle" : m));
        const c = classify(text);
        if (c) toConfirm(c, text);
        else {
          setMode("idle");
          setHint("Anlayamadım. Aşağıdan seçebilirsiniz.");
          say("anlamadim");
        }
      },
      onError: (err) => {
        // Sessizce sahte talep açma; yaşlıya ne olduğunu söyle ve seçenek bırak
        setMode("idle");
        setHint(err === "not-allowed" || err === "service-not-allowed" ? "Mikrofona izin verilmedi. Aşağıdaki düğmelerden seçebilirsiniz." : "Ses anlaşılamadı. Aşağıdaki düğmelerden seçebilirsiniz.");
      },
    });
  };

  if (mode === "confirm" && cat) {
    return (
      <main className="rise flex flex-1 flex-col px-5 pb-8 pt-10">
        <CatIcon c={cat} size="xl" />
        {heard && <p className="mt-6 text-[20px] italic text-muted">“{heard}”</p>}
        <h1 className="mt-3 text-[32px] font-bold leading-tight">{CONFIRM_Q[cat]}</h1>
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
            className="h-[84px] text-[28px]"
            onClick={() => {
              createTask(elderId, cat, { spoken: heard || undefined });
              say("alindi");
              setMode("idle");
              onCreated();
            }}
          >
            <Check className="size-9" strokeWidth={2.6} /> Evet, istiyorum
          </Button>
          <Button size="xl" variant="soft" onClick={() => setMode("idle")}>
            Vazgeç
          </Button>
        </div>
      </main>
    );
  }

  const listening = mode === "listening";
  const pendingBanner = pending && (
    <button onClick={onPending} className="press mt-4 flex w-full items-center gap-4 rounded-2xl bg-primary p-4 text-left text-white">
      <CatIcon c={pending.category} size="md" className="bg-white/95" />
      <span className="flex-1">
        <span className="block text-[20px] font-bold leading-tight">{pending.title}</span>
        <span className="text-[17px] text-white/90">Talebiniz sürüyor, durumu görün</span>
      </span>
      <ChevronRight className="size-7" />
    </button>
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
          onClick={() => (listening ? stopRef.current() : startMic())}
          aria-label={listening ? "Dinlemeyi bitir" : "Konuşmak için dokunun"}
          className={cn(
            "press relative grid size-[208px] place-items-center rounded-full text-white shadow-float ring-[14px] transition-colors",
            listening ? "bg-primary-dark ring-primary/25" : "bg-primary ring-primary-soft",
          )}
        >
          {listening && <span className="absolute inset-0 animate-ping rounded-full bg-primary/30 motion-reduce:hidden" />}
          {listening ? (
            <span className="wave flex h-14 items-center gap-1.5" aria-hidden>
              <span className="h-14" />
              <span className="h-14" />
              <span className="h-14" />
              <span className="h-14" />
              <span className="h-14" />
            </span>
          ) : (
            <Mic className="size-20" strokeWidth={2} />
          )}
        </button>
        <p className="mt-6 text-center text-[26px] font-bold">{listening ? "Dinliyorum…" : "Konuşmak için dokunun"}</p>
        <p className="mt-1 min-h-7 text-center text-[19px] text-muted">{listening ? (heard ? `“${heard}”` : "Bitince tekrar dokunun") : "Ne lazım, söylemeniz yeterli"}</p>
      </div>
      {hint && <p className="mt-3 rounded-2xl bg-accent-soft px-4 py-3 text-[18px] text-accent-ink">{hint}</p>}

      <p className="mb-3 mt-8 text-[18px] font-bold text-muted">Ya da seçin</p>
      <div className="grid grid-cols-2 gap-3">
        {(["ilac", "pazar", "dijital", "refakat"] as Category[]).map((c) => (
          <button key={c} onClick={() => toConfirm(c, "")} className="press flex min-h-[150px] flex-col justify-between rounded-2xl border border-line bg-surface p-5 shadow-card text-left">
            <CatIcon c={c} size="lg" />
            <span>
              <span className="block text-[23px] font-bold leading-tight">{ELDER_LABEL[c]}</span>
              <span className="text-[16px] text-muted">{ELDER_SUB[c]}</span>
            </span>
          </button>
        ))}
        <button onClick={() => toConfirm("poset", "")} className="press col-span-2 flex items-center gap-4 rounded-2xl border border-line bg-surface p-5 shadow-card text-left">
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

function Status({ task, onDone, onHome }: { task: Task; onDone: () => void; onHome: () => void }) {
  const youths = useApp((s) => s.youths);
  const cancelTask = useApp((s) => s.cancelTask);
  const [asking, setAsking] = useState(false);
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

  if (task.status === "delivered") {
    return (
      <main className="rise flex flex-1 flex-col items-center px-5 pb-8 pt-14 text-center">
        <div className="grid size-28 place-items-center rounded-full bg-primary-soft text-primary">
          <Check className="size-16" strokeWidth={2.6} />
        </div>
        <h1 className="mt-6 text-[34px] font-bold">Teslim edildi</h1>
        <p className="mt-2 text-[22px] text-muted">Geçmiş olsun, iyi günler dileriz.</p>
        <p className="mt-8 flex items-center gap-3 rounded-2xl bg-surface p-5 text-left text-[18px] border border-line">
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
              {s.done ? <Check className="size-6" strokeWidth={2.6} /> : <span className="text-[18px] font-bold">{i + 1}</span>}
            </span>
            <span className={cn("text-[22px]", s.done || i === current ? "font-bold" : "text-muted")}>{s.text}</span>
          </li>
        ))}
      </ol>

      {youth && (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-5 shadow-card">
          <div className="flex items-center gap-4">
            <span className="grid size-[68px] shrink-0 place-items-center rounded-full bg-accent-soft text-[26px] font-bold text-accent-ink">
              {youth.name.split(" ").map((p) => p[0]).join("")}
            </span>
            <div>
              <p className="text-[26px] font-bold leading-tight">{first}</p>
              <p className="flex items-center gap-1.5 text-[17px] text-primary">
                <BadgeCheck className="size-5" /> Kimliği doğrulandı
              </p>
            </div>
          </div>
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
