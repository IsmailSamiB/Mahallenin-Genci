import { useEffect, useState, useRef } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { BadgeCheck, CalendarClock, Check, ChevronRight, Gift, HandHeart, Pin, PinOff, Plus, ShieldCheck, Star, Trash2, X } from "lucide-react";
import { Map, type Pin as MapPin } from "@/components/Map";
import { QrCode } from "@/components/QrCode";
import { Button } from "@/components/ui/button";
import { Badge, Card, List, SectionTitle } from "@/components/ui/card";
import { Sheet } from "@/components/ui/dialog";
import { ConfirmSheet } from "@/components/ui/confirm";
import { CatIcon } from "@/components/category";
import { CATEGORY, COUPONS, ELDERS, MERCHANTS, NEIGHBORHOODS } from "@/data/seed";
import type { Category, Coupon, LatLng, Routine, Task } from "@/data/types";
import { useApp } from "@/store/useApp";
import { facePhoto, tierOf } from "@/lib/trust";
import { ago, cn, tl, useCountUp } from "@/lib/utils";

type Tab = "bugun" | "rutin" | "hesap";

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("");

export default function FamilyApp() {
  const [params, setParams] = useSearchParams();
  const neighborhoodId = useApp((s) => s.neighborhoodId);
  const elder = ELDERS.find((e) => e.neighborhoodId === neighborhoodId && e.familyName) ?? ELDERS[0];
  const nb = NEIGHBORHOODS.find((n) => n.id === elder.neighborhoodId)!;
  const active = useApp((s) => s.tasks).find((t) => t.elderId === elder.id && t.status !== "delivered");
  const paramTab = params.get("tab");
  const validParamTab: Tab | null = paramTab === "rutin" || paramTab === "hesap" || paramTab === "bugun" ? paramTab : null;
  const [localTab, setLocalTab] = useState<Tab>("bugun");
  const tab: Tab = validParamTab ?? localTab;
  const focusYouth = params.get("focus") === "genc";

  useEffect(() => {
    if (focusYouth && tab === "bugun") {
      requestAnimationFrame(() => {
        document.getElementById("mahallemin-genci")?.scrollIntoView({ behavior: "smooth", block: "center" });
      });
    }
  }, [focusYouth, tab]);

  const selectTab = (next: Tab) => {
    setLocalTab(next);
    if (params.has("tab") || params.has("focus")) {
      setParams({}, { replace: true });
    }
  };

  return (
    <div className="min-h-dvh bg-bg pb-10 text-[15px]">
      <header className="px-5 pt-5">
        <div className="flex items-center gap-3">
          <span className="relative grid size-14 place-items-center rounded-full bg-accent-ink text-lg font-bold text-white">
            {initials(elder.name)}
            <span className={cn("absolute bottom-0 right-0 size-4 rounded-full border-[3px] border-bg", active ? "bg-accent" : "bg-primary")} />
          </span>
          <div>
            <h1 className="text-[24px] font-semibold leading-tight">{elder.short}</h1>
            <p className="text-sm text-muted">
              {active ? "Şu an bir destek sürüyor" : "Evde · her şey yolunda"} · {nb.name.split(" ·")[0]}
            </p>
          </div>
          <Link to="/aile/profil" aria-label="Profil" className="ml-auto grid size-11 shrink-0 place-items-center rounded-full bg-text text-sm font-bold text-surface">{elder.familyName?.[0]}</Link>
        </div>
        <div role="tablist" className="mt-6 flex gap-1 rounded-full bg-sunken p-1">
          {(
            [
              ["bugun", "Bugün"],
              ["rutin", "Rutinler"],
              ["hesap", "Plan ve destek"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              role="tab"
              aria-selected={tab === id}
              onClick={() => selectTab(id)}
              className={cn("press min-h-[44px] flex-1 rounded-full text-[14px] font-semibold transition-colors duration-200", tab === id ? "bg-surface text-text shadow-card" : "text-muted")}
            >
              {label}
            </button>
          ))}
        </div>
      </header>
      <main key={tab} className="rise mt-5 grid grid-cols-[minmax(0,1fr)] gap-5 px-5">
        {tab === "bugun" && <Today elderId={elder.id} />}
        {tab === "rutin" && <Routines elderId={elder.id} />}
        {tab === "hesap" && <Plan elderId={elder.id} />}
      </main>
    </div>
  );
}

/* ---------------- Bugün ---------------- */
function useNow(ms = 1000) {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const i = setInterval(() => setNow(Date.now()), ms);
    return () => clearInterval(i);
  }, [ms]);
  return now;
}

const lerp = (a: LatLng, b: LatLng, k: number): LatLng => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

function Today({ elderId }: { elderId: string }) {
  const now = useNow();
  const tasks = useApp((s) => s.tasks).filter((t) => t.elderId === elderId);
  const youths = useApp((s) => s.youths);
  const pinnedId = useApp((s) => s.pinned[elderId]);
  const feed = useApp((s) => s.feed);
  const createTask = useApp((s) => s.createTask);
  const elder = ELDERS.find((e) => e.id === elderId)!;
  const activeList = tasks.filter((t) => t.status !== "delivered");
  const delivered = tasks.filter((t) => t.status === "delivered");
  const [view, setView] = useState<Task | null>(null);
  const [reqCat, setReqCat] = useState<Category | null>(null);
  const [dupPending, setDupPending] = useState<{ cat: Category; detail: string } | null>(null);
  // Demo sahnesi: ?fis=<görev> teslim edilen görevin fişini bir kez açar
  const [params] = useSearchParams();
  const fis = params.get("fis");
  const opened = useRef<string | null>(null);
  useEffect(() => {
    if (!fis || opened.current === fis) return;
    const t = tasks.find((x) => x.id === fis && x.status === "delivered");
    if (t) {
      opened.current = fis;
      setView(t);
    }
  }, [fis, tasks]);
  const ids = new Set(tasks.map((t) => t.id));
  const items = feed
    .filter((f) => (f.neighborhoodId ? f.neighborhoodId === elder.neighborhoodId : !!f.taskId && ids.has(f.taskId)) && (!f.taskId || ids.has(f.taskId)))
    .slice(0, 6);
  const fallbackYouth = youths.find((y) => y.id === pinnedId && !y.banned) ?? youths.find((y) => y.neighborhoodId === elder.neighborhoodId && !y.banned);

  const submitRequest = (c: Category, detail: string, second = false) => {
    createTask(elderId, c, { detail, byFamily: true });
    setReqCat(null);
    toast.success(second ? "İkinci talep mahalle gençlerine iletildi" : "Talep mahalle gençlerine iletildi");
  };

  return (
    <>
      {activeList.length > 0 ? (
        <div className="grid gap-4">
          {activeList.map((t) => (
            <Card key={t.id} className="rise overflow-hidden">
              <Live task={t} now={now} />
            </Card>
          ))}
        </div>
      ) : (
        <Card className="rise flex items-center gap-4 p-4">
          <span className="grid size-12 place-items-center rounded-xl bg-primary-soft text-primary">
            <Check className="size-6" />
          </span>
          <div>
            <p className="font-semibold">Bugün açık bir ihtiyaç yok</p>
            <p className="text-sm text-muted">{delivered[0] ? `Son destek: ${delivered[0].title}, ${ago(delivered[0].updatedAt)}` : "Talep açıldığında burada canlı takip edersiniz."}</p>
          </div>
        </Card>
      )}

      {!activeList.some((t) => t.youthId) && fallbackYouth && (
        <Card id="mahallemin-genci" className="overflow-hidden">
          <YouthStrip youthId={fallbackYouth.id} elderId={elder.id} />
        </Card>
      )}

      <div>
        <SectionTitle>{elder.short} adına iste</SectionTitle>
        <div className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1">
          {(Object.keys(CATEGORY) as Category[]).map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setReqCat(c)}
              className="press flex min-h-[44px] shrink-0 items-center gap-2 rounded-full border border-line bg-surface py-1 pl-1 pr-4 text-[14px] font-semibold"
            >
              <CatIcon c={c} size="sm" className="rounded-full" />
              {CATEGORY[c].short}
            </button>
          ))}
        </div>
        <p className="mt-2 text-[13px] text-muted">Kategori seçip alınacakları ve detayları girin.</p>
      </div>

      <Sheet open={!!reqCat} onOpenChange={(o) => !o && setReqCat(null)} title={reqCat ? `${CATEGORY[reqCat].label} detayı` : ""}>
        {reqCat && (
          <FamilyRequestForm
            category={reqCat}
            onSubmit={(detail) => {
              if (activeList.some((t) => t.category === reqCat)) {
                setReqCat(null);
                setDupPending({ cat: reqCat, detail });
              } else {
                submitRequest(reqCat, detail);
              }
            }}
          />
        )}
      </Sheet>

      <ConfirmSheet
        open={!!dupPending}
        title="Aynı kategoride açık talep var"
        confirmLabel="Evet, yine de aç"
        onConfirm={() => {
          if (dupPending) submitRequest(dupPending.cat, dupPending.detail, true);
        }}
        onClose={() => setDupPending(null)}
      >
        Şu an süren bir <strong className="text-text">{dupPending ? CATEGORY[dupPending.cat].label.toLocaleLowerCase("tr-TR") : ""}</strong> talebi zaten var. Yanlışlıkla basmadıysanız ikinci bir talep daha açabilirsiniz.
      </ConfirmSheet>

      {delivered.length > 0 && (
        <div>
          <SectionTitle>Teslimatlar</SectionTitle>
          <List>
            {delivered.map((t) => (
              <button key={t.id} onClick={() => setView(t)} className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-sunken/60">
                {t.photo ? <img src={t.photo} alt="" className="size-12 rounded-2xl object-cover" /> : <CatIcon c={t.category} />}
                <div className="min-w-0 flex-1">
                  <p className="truncate font-semibold">{t.title}</p>
                  <p className="text-[13px] text-muted">
                    {youths.find((y) => y.id === t.youthId)?.name.split(" ")[0]} · {ago(t.updatedAt)}
                  </p>
                </div>
                <Badge tone="green">Teslim</Badge>
                <ChevronRight className="size-4 text-muted/60" />
              </button>
            ))}
          </List>
        </div>
      )}

      <div>
        <SectionTitle>Hareketler</SectionTitle>
        <List className="px-4 py-2">
          {items.map((f, i) => (
            <div key={f.id} className="relative flex gap-3 py-2.5">
              {i < items.length - 1 && <span className="absolute left-[4px] top-[22px] bottom-[-6px] w-px bg-line" aria-hidden />}
              <span className="relative mt-1.5 flex flex-col items-center">
                <span className={cn("size-2.5 rounded-full", i === 0 ? "bg-accent" : "bg-line")} />
              </span>
              <div>
                <p className="text-[14px] leading-snug">{f.text}</p>
                <p className="text-[13px] text-muted">{ago(f.ts)}</p>
              </div>
            </div>
          ))}
          {!items.length && <p className="py-2 text-muted">Henüz hareket yok.</p>}
        </List>
      </div>

      <Sheet open={!!view} onOpenChange={(o) => !o && setView(null)} title={view?.title ?? ""}>
        {view && <DeliveryDetail task={view} />}
      </Sheet>
    </>
  );
}

type MarketRow = { name: string; amount: string };

const AMOUNT_PRESETS: Record<Exclude<Category, "pazar" | "dijital">, { label: string; options: string[] }> = {
  ilac: { label: "Kutu / adet", options: ["1 kutu", "2 kutu", "3 kutu"] },
  poset: { label: "Tahmini ağırlık / adet", options: ["1 adet", "2 adet", "~5 kg", "~10 kg+"] },
  refakat: { label: "Tahmini süre", options: ["30 dk", "45 dk", "1 saat"] },
};

const TEXT_PROMPT: Record<Exclude<Category, "pazar">, { label: string; placeholder: string }> = {
  ilac: { label: "İlaç adı veya reçete numarası", placeholder: "Ör. Beloc 50 mg veya Reçete no: 4Y7K2Q" },
  poset: { label: "Ne taşınacak ve nereden alınacak?", placeholder: "Ör. Kargo şubesinden 1 koli veya market poşeti" },
  dijital: { label: "Hangi konuda destek gerekiyor?", placeholder: "Ör. WhatsApp görüntülü arama kurulumu" },
  refakat: { label: "Nereye gidilecek ve saat kaçta?", placeholder: "Ör. Caferağa ASM, saat 14:30" },
};

function FamilyRequestForm({ category, onSubmit }: { category: Category; onSubmit: (detail: string) => void }) {
  const [rows, setRows] = useState<MarketRow[]>([{ name: "", amount: "1 kg" }]);
  const [text, setText] = useState("");
  const [unit, setUnit] = useState(() => (category === "ilac" ? "1 kutu" : category === "poset" ? "1 adet" : category === "refakat" ? "30 dk" : ""));
  const [error, setError] = useState("");

  if (category === "pazar") {
    const validRows = rows.filter((r) => r.name.trim() && r.amount.trim());
    const hasIncomplete = rows.some((r) => (r.name.trim() && !r.amount.trim()) || (!r.name.trim() && r.amount.trim() && rows.length > 1));

    const handleMarketSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      if (!validRows.length) {
        setError("En az bir ürün adı ve kilo/miktar girin (ör. Domates · 1 kg).");
        return;
      }
      if (hasIncomplete) {
        setError("Eklediğiniz her ürün için hem ad hem kilo/miktar doldurun.");
        return;
      }
      onSubmit(validRows.map((r) => `${r.name.trim()} (${r.amount.trim()})`).join(", "));
    };

    return (
      <form className="grid gap-4" onSubmit={handleMarketSubmit}>
        <p className="text-sm text-muted">Alınacak ürünleri ve kilolarını / miktarlarını yazın. Bu alan zorunludur.</p>
        <div className="grid gap-2.5">
          {rows.map((r, i) => (
            <div key={i} className="flex items-center gap-2">
              <input
                value={r.name}
                onChange={(e) => {
                  setError("");
                  setRows((prev) => prev.map((x, idx) => (idx === i ? { ...x, name: e.target.value } : x)));
                }}
                placeholder={i === 0 ? "Ürün (ör. Domates)" : "Ürün adı"}
                aria-label={`${i + 1}. ürün adı`}
                autoFocus={i === 0}
                className="h-12 min-w-0 flex-1 rounded-xl bg-sunken px-3.5 text-[14px] outline-none focus:ring-2 focus:ring-primary"
              />
              <input
                value={r.amount}
                onChange={(e) => {
                  setError("");
                  setRows((prev) => prev.map((x, idx) => (idx === i ? { ...x, amount: e.target.value } : x)));
                }}
                placeholder="1 kg"
                aria-label={`${i + 1}. ürün miktarı`}
                className="h-12 w-24 shrink-0 rounded-xl bg-sunken px-3 text-[14px] font-semibold outline-none focus:ring-2 focus:ring-primary"
              />
              {rows.length > 1 && (
                <button
                  type="button"
                  aria-label="Satırı kaldır"
                  onClick={() => setRows((prev) => prev.filter((_, idx) => idx !== i))}
                  className="grid size-11 shrink-0 place-items-center rounded-xl text-muted hover:bg-rose-soft/60 hover:text-rose"
                >
                  <X className="size-4" />
                </button>
              )}
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setRows((prev) => [...prev, { name: "", amount: "1 kg" }])}
          className="press inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-dashed border-line text-[14px] font-semibold text-primary hover:bg-primary-soft/40"
        >
          <Plus className="size-4" /> Ürün ekle
        </button>
        {error && (
          <p role="alert" className="text-sm font-medium text-rose">
            {error}
          </p>
        )}
        <Button type="submit" size="lg" className="w-full">
          Talebi gönder
        </Button>
      </form>
    );
  }

  const prompt = TEXT_PROMPT[category];
  const preset = category !== "dijital" ? AMOUNT_PRESETS[category] : null;

  const handleOtherSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (text.trim().length < 3) {
      setError("Lütfen istenen işlemi kısaca detaylandırın.");
      return;
    }
    const detail = preset && unit ? `${text.trim()} · ${unit}` : text.trim();
    onSubmit(detail);
  };

  return (
    <form className="grid gap-4" onSubmit={handleOtherSubmit}>
      <label className="grid gap-1.5 text-sm font-semibold">
        {prompt.label} <span className="font-normal text-muted">(zorunlu)</span>
        <textarea
          rows={2}
          value={text}
          onChange={(e) => {
            setError("");
            setText(e.target.value);
          }}
          placeholder={prompt.placeholder}
          autoFocus
          className="rounded-xl bg-sunken px-3.5 py-3 text-[14px] font-normal outline-none focus:ring-2 focus:ring-primary"
        />
      </label>
      {preset && (
        <div>
          <p className="mb-2 text-sm font-semibold">{preset.label}</p>
          <div className="flex flex-wrap gap-2">
            {preset.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setUnit(opt)}
                className={cn(
                  "min-h-[40px] rounded-full px-3.5 text-sm font-semibold transition-colors",
                  unit === opt ? "bg-primary text-white" : "bg-sunken text-text",
                )}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm font-medium text-rose">
          {error}
        </p>
      )}
      <Button type="submit" size="lg" className="w-full">
        Talebi gönder
      </Button>
    </form>
  );
}

function Live({ task, now }: { task: Task; now: number }) {
  const youths = useApp((s) => s.youths);
  const cancelTask = useApp((s) => s.cancelTask);
  const [askCancel, setAskCancel] = useState(false);
  const youth = youths.find((y) => y.id === task.youthId);
  const elder = ELDERS.find((e) => e.id === task.elderId)!;
  const shop = MERCHANTS.find((m) => m.id === task.pickupId);
  const canCancel = task.status === "open" || task.status === "accepted";

  let pos: LatLng | null = null;
  if (youth) {
    const k = Math.min(1, (now - task.updatedAt) / 40000);
    if (task.status === "accepted") pos = lerp(youth.coords, shop?.coords ?? elder.coords, k);
    if (task.status === "picked") pos = lerp(shop?.coords ?? youth.coords, elder.coords, k);
  }
  const pins: MapPin[] = [{ pos: elder.coords, kind: "elder", label: "Ev" }];
  if (shop) pins.push({ pos: shop.coords, kind: "shop", popup: shop.name });
  if (pos) pins.push({ pos, kind: "youth", label: youth!.name[0] });

  const first = youth?.name.split(" ")[0];
  const label = task.status === "open" ? "Mahalle gençleri aranıyor" : task.status === "accepted" ? `${first} yolda${shop ? `, önce ${shop.name}` : ""}` : `${first} eve doğru geliyor`;
  const step = task.status === "open" ? 1 : task.status === "accepted" ? 2 : 3;

  return (
    <div>
      <div className="flex items-center gap-3 p-4">
        <CatIcon c={task.category} />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[17px] font-semibold leading-tight">{label}</p>
          <p className="flex items-center gap-1.5 text-[13px] text-muted">
            <span className="size-2 animate-pulse rounded-full bg-accent" /> {task.title}, şu an
          </p>
        </div>
        <Badge tone={task.funding === "askida" ? "orange" : "neutral"}>{task.funding === "askida" ? "Hediye" : tl(task.fee)}</Badge>
      </div>
      <div className="flex gap-1 px-4 pb-3">
        {[1, 2, 3, 4].map((n) => (
          <span key={n} className={cn("h-1 flex-1 rounded-full", n <= step ? "bg-primary" : "bg-line")} />
        ))}
      </div>
      <Map center={elder.coords} pins={pins} route={shop ? [shop.coords, elder.coords] : undefined} className="h-48" />
      {youth && (
        <div id="mahallemin-genci">
          <YouthStrip youthId={youth.id} elderId={elder.id} />
        </div>
      )}
      {canCancel && (
        <div className="border-t border-line px-4 py-2">
          <button
            type="button"
            onClick={() => setAskCancel(true)}
            className="press flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-xl text-[14px] font-semibold text-rose hover:bg-rose-soft/50"
          >
            <X className="size-4" /> Talebi iptal et
          </button>
        </div>
      )}
      <ConfirmSheet
        open={askCancel}
        title="Talebi iptal edelim mi?"
        confirmLabel="Evet, iptal et"
        destructive
        onConfirm={() => {
          cancelTask(task.id);
          toast("Talep iptal edildi");
        }}
        onClose={() => setAskCancel(false)}
      >
        <strong className="text-text">{task.title}</strong> talebi kaldırılacak. Ücret alınmaz.
      </ConfirmSheet>
    </div>
  );
}

function YouthStrip({ youthId, elderId }: { youthId: string; elderId: string }) {
  const youth = useApp((s) => s.youths.find((y) => y.id === youthId))!;
  const pinned = useApp((s) => s.pinned[elderId]);
  const pin = useApp((s) => s.pinYouth);
  const unpin = useApp((s) => s.unpinYouth);
  const first = youth.name.split(" ")[0];
  const prev = pinned;
  const doPin = () => {
    pin(elderId, youthId);
    toast.success(`${first} artık Mahallemin Genci`, {
      description: "Yeni talepler önce ona gider.",
      action: { label: "Geri al", onClick: () => (prev ? pin(elderId, prev) : unpin(elderId)) },
    });
  };
  const doUnpin = () => {
    unpin(elderId);
    toast(`${first} sabitlemeden çıkarıldı`, {
      description: "Talepler yine mahalledeki tüm gençlere gider.",
      action: { label: "Geri al", onClick: () => pin(elderId, youthId) },
    });
  };
  return (
    <div className="flex items-center gap-3 p-4">
      <img src={facePhoto(youth)} alt={`${first} fotoğrafı`} className="size-12 shrink-0 rounded-full object-cover" />
      <div className="min-w-0 flex-1">
        <p className="font-semibold">{youth.name}</p>
        {pinned === youthId && (
          <p className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[12px] font-semibold text-primary-dark">
            <Pin className="size-3 fill-current" /> Mahallemin Genci
          </p>
        )}
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted">
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <BadgeCheck className="size-3.5 text-primary" /> Seviye {tierOf(youth).level} · {tierOf(youth).name}
          </span>
          <span className="inline-flex items-center gap-1 whitespace-nowrap">
            <Star className="size-3 fill-accent text-accent" /> {youth.rating} · {youth.completed} görev
          </span>
        </p>
      </div>
      {pinned === youthId ? (
        <Button size="sm" variant="outline" className="min-h-[44px] shrink-0 px-4" onClick={doUnpin} aria-label={`${first} sabitlemesini kaldır`}>
          <PinOff className="size-4" /> Kaldır
        </Button>
      ) : (
        <Button size="sm" variant="tint" className="min-h-[44px] shrink-0 px-4" onClick={doPin}>
          <Pin className="size-4" /> Sabitle
        </Button>
      )}
    </div>
  );
}

function DeliveryDetail({ task }: { task: Task }) {
  const shop = MERCHANTS.find((m) => m.id === task.pickupId);
  return (
    <div className="grid gap-3">
      {task.photo && <img src={task.photo} alt="Kapıdan teslimat fotoğrafı" className="w-full rounded-2xl" />}
      <div className="mx-auto w-full max-w-[300px]">
        <div className="mx-2 h-1.5 rounded-full bg-text/15" aria-hidden />
        <div className="-mt-0.5 overflow-hidden px-1.5 pb-2.5 pt-0.5">
          <div className="receipt receipt-print w-full bg-white px-5 pt-4 font-mono text-[13px] text-text drop-shadow-[0_2px_8px_rgb(27_29_34/0.12)]">
            <p className="text-center font-bold uppercase">{shop?.name ?? "Mahallenin Genci"}</p>
            <p className="text-center text-muted">
              {new Date(task.updatedAt).toLocaleDateString("tr-TR")} {new Date(task.updatedAt).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit" })}
            </p>
            <div className="my-3 border-t border-dashed border-text/40" />
            {task.receiptTotal && (
              <p className="flex justify-between">
                <span>{task.title}</span>
                <span>{task.receiptTotal.toFixed(2)}</span>
              </p>
            )}
            <p className="flex justify-between">
              <span>Hizmet bedeli</span>
              <span>{task.funding === "askida" ? "HEDİYE" : task.fee.toFixed(2)}</span>
            </p>
            <div className="my-3 border-t border-dashed border-text/40" />
            <p className="flex justify-between font-bold">
              <span>TOPLAM</span>
              <span>{((task.receiptTotal ?? 0) + (task.funding === "askida" ? 0 : task.fee)).toFixed(2)} TL</span>
            </p>
            <p className="receipt-stamp mt-1 text-muted">Sanal kart •••• 4821 · nakitsiz</p>
          </div>
        </div>
      </div>
      <p className="kvkk-seal-in flex items-center gap-2 rounded-2xl bg-primary-soft p-3 text-sm text-primary-dark">
        <ShieldCheck className="size-5 shrink-0" /> KVKK: açık adres ve reçete bilgisi teslimat anında gencin ekranından silindi.
      </p>
      {task.youthId && (
        <Card className="overflow-hidden">
          <YouthStrip youthId={task.youthId} elderId={task.elderId} />
        </Card>
      )}
    </div>
  );
}

/* ---------------- Rutinler ---------------- */
function Routines({ elderId }: { elderId: string }) {
  const routines = useApp((s) => s.routines).filter((r) => r.elderId === elderId);
  const add = useApp((s) => s.addRoutine);
  const remove = useApp((s) => s.removeRoutine);
  const [open, setOpen] = useState(false);
  const [del, setDel] = useState<Routine | null>(null);
  const [cat, setCat] = useState<Category>("pazar");
  const [day, setDay] = useState("Her cuma 11:00");
  const [note, setNote] = useState("");
  const [limit, setLimit] = useState(300);

  return (
    <>
      <p className="px-1 text-sm text-muted">Rutin görevler zamanı gelince kendiliğinden açılır ve mahalle turlarına eklenir.</p>
      <List>
        {routines.map((r) => (
          <div key={r.id} className="flex items-center gap-3 px-4 py-3">
            <CatIcon c={r.category} />
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{r.note}</p>
              <p className="flex items-center gap-1 text-[13px] text-muted">
                <CalendarClock className="size-3.5" /> {r.day}
              </p>
            </div>
            {r.limit > 0 && <span className="text-sm font-semibold text-muted">≤ {tl(r.limit)}</span>}
            <button
              type="button"
              onClick={() => setDel(r)}
              aria-label={`${r.note} rutinini sil`}
              title="Rutini sil"
              className="press grid size-11 shrink-0 place-items-center rounded-full text-muted hover:bg-rose-soft/60 hover:text-rose"
            >
              <Trash2 className="size-4" />
            </button>
          </div>
        ))}
        {!routines.length && <p className="px-4 py-4 text-muted">Henüz rutin yok.</p>}
      </List>
      <Button size="lg" variant="tint" onClick={() => setOpen(true)}>
        <Plus className="size-5" /> Yeni rutin ekle
      </Button>
      <Sheet open={open} onOpenChange={setOpen} title="Yeni rutin">
        <div className="grid gap-5">
          <div>
            <p className="mb-2 text-sm font-semibold">Ne yapılsın?</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(CATEGORY) as Category[]).map((c) => (
                <button
                  key={c}
                  onClick={() => setCat(c)}
                  className={cn("min-h-[40px] rounded-full px-3.5 py-2 text-sm font-semibold transition-colors", cat === c ? "bg-primary text-white" : "bg-sunken text-text")}
                >
                  {CATEGORY[c].short}
                </button>
              ))}
            </div>
          </div>
          <label className="grid gap-1.5 text-sm font-semibold">
            Kısa not (isteğe bağlı)
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder='Ör. "Beloc 50 mg" veya "Salı pazarı"'
              className="h-12 rounded-2xl bg-sunken px-4 font-normal outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Ne zaman?
            <input value={day} onChange={(e) => setDay(e.target.value)} className="h-12 rounded-2xl bg-sunken px-4 font-normal outline-none focus:ring-2 focus:ring-primary" />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold">
            Harcama limiti (tek kullanımlık sanal kart)
            <input type="number" min={0} step={50} inputMode="numeric" value={limit} onChange={(e) => setLimit(Math.max(0, Math.round(+e.target.value || 0)))} className="h-12 rounded-2xl bg-sunken px-4 font-normal outline-none focus:ring-2 focus:ring-primary" />
          </label>
          <Button
            size="lg"
            onClick={() => {
              if (!day.trim()) {
                toast.error("Ne zaman yapılacağını yazın, örneğin: Her salı 10:00");
                return;
              }
              add({ elderId, category: cat, day: day.trim(), limit, note: note.trim() || CATEGORY[cat].label });
              setNote("");
              setOpen(false);
              toast.success("Rutin eklendi");
            }}
          >
            Kaydet
          </Button>
        </div>
      </Sheet>
      <ConfirmSheet
        open={!!del}
        title="Rutin silinsin mi?"
        confirmLabel="Evet, sil"
        destructive
        onConfirm={() => {
          if (!del) return;
          remove(del.id);
          toast("Rutin silindi");
        }}
        onClose={() => setDel(null)}
      >
        <strong className="text-text">{del?.note}</strong> ({del?.day}) rutini kaldırılacak.
      </ConfirmSheet>
    </>
  );
}

/* ---------------- Plan & destek ---------------- */
function Plan({ elderId }: { elderId: string }) {
  const sub = useApp((s) => s.subscription);
  const setSub = useApp((s) => s.setSubscription);
  const pool = useApp((s) => s.pool);
  const donate = useApp((s) => s.donate);
  const animPoolBalance = useCountUp(pool.balance, 460, "family-pool-balance");
  const animPoolServed = useCountUp(pool.served, 460, "family-pool-served");
  const [ask, setAsk] = useState<{ n: number; price: string } | null>(null);
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const plans = [
    { id: "gorev" as const, name: "Paketsiz", price: "₺150–300/görev", desc: "Görev başı ödeme, büyük kısmı gence", tag: "" },
    { id: "komsu" as const, name: "Komşu", price: "₺550/ay", desc: "3 görev dahil, canlı takip, fiş ve fotoğraf", tag: "" },
    { id: "aile" as const, name: "Aile Bakım", price: "₺900/ay", desc: "5 görev dahil, canlı takip, sabit genç, fazla görevde %10 indirim", tag: "En çok seçilen" },
    { id: "goz" as const, name: "Gözün Arkada Kalmasın", price: "₺1.400/ay", desc: "8 görev dahil (1’i refakat olabilir), sabit genç, öncelikli eşleşme, haftalık aile özeti", tag: "" },
  ];
  return (
    <>
      <div>
        <SectionTitle>Aboneliğiniz</SectionTitle>
        <List role="radiogroup" aria-label="Abonelik planı">
          {plans.map((p) => (
            <button key={p.id} role="radio" aria-checked={sub === p.id} onClick={() => setSub(p.id)} className="flex w-full items-center gap-3 px-4 py-3.5 text-left">
              <span className={cn("grid size-6 shrink-0 place-items-center rounded-full border-2", sub === p.id ? "border-primary bg-primary text-white" : "border-line")}>
                {sub === p.id && <Check className="size-3.5" strokeWidth={3} />}
              </span>
              <div className="flex-1">
                <p className="font-semibold">
                  {p.name}
                  {p.tag && <span className="ml-2 rounded-full bg-primary-soft px-2 py-0.5 text-[11px] font-semibold text-primary-dark">{p.tag}</span>}
                </p>
                <p className="text-[13px] text-muted">{p.desc}</p>
              </div>
              <span className="shrink-0 text-right font-semibold">{p.price}</span>
            </button>
          ))}
        </List>
      </div>

      <div className="rounded-2xl bg-accent-soft p-5">
        <p className="flex items-center gap-2 text-lg font-semibold text-accent-ink">
          <HandHeart className="size-5" /> Hediye Görev
        </p>
        <p className="mt-1 text-sm text-accent-ink">
          Mahallenizdeki bir büyüğümüze görev hediye edin. Şu an <strong>{animPoolBalance} hediye görev</strong> bekliyor, bugüne kadar{" "}
          <strong>{animPoolServed.toLocaleString("tr-TR")}</strong> görev hediye edildi.{" "}
          <Link to="/havuz" className="font-semibold text-accent-ink underline underline-offset-2">Nasıl çalışır?</Link>
        </p>
        <div className="mt-4 grid grid-cols-2 gap-2">
          <Button variant="accent" onClick={() => setAsk({ n: 1, price: "₺200" })}>
            1 görev · ₺200
          </Button>
          <Button variant="outline" onClick={() => setAsk({ n: 5, price: "₺950" })}>
            5 görev · ₺950
          </Button>
        </div>
      </div>

      <div>
        <SectionTitle>Size özel</SectionTitle>
        <List>
          {COUPONS.filter((c) => c.audience === "aile").map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCoupon(c)}
              className="press flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-sunken/60"
            >
              <span className="grid size-10 shrink-0 place-items-center rounded-full bg-rose-soft text-rose">
                <Gift className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-semibold">{c.text}</p>
                <p className="text-[13px] text-muted">{c.from}</p>
              </div>
              <ChevronRight className="size-4 shrink-0 text-muted/60" />
            </button>
          ))}
        </List>
      </div>
      <Sheet open={!!coupon} onOpenChange={(o) => !o && setCoupon(null)} title={coupon?.from ?? ""}>
        {coupon && (
          <div className="grid justify-items-center gap-4 text-center">
            <p className="text-[20px] font-semibold">{coupon.text}</p>
            <QrCode seed={coupon.id + elderId} />
            <p className="font-mono text-[22px] font-bold tracking-[0.2em]">MG-{coupon.id.toUpperCase()}-AILE</p>
            <p className="text-sm text-muted">Kasada veya online ödeme ekranında bu kodu gösterin.</p>
            <Button size="lg" className="w-full" onClick={() => setCoupon(null)}>
              Tamam
            </Button>
          </div>
        )}
      </Sheet>
      <ConfirmSheet
        open={!!ask}
        title="Görev hediye et"
        confirmLabel={`${ask?.price ?? ""} öde ve hediye et`}
        onConfirm={() => {
          if (!ask) return;
          donate(ask.n);
          toast.success(`${ask.n} görev hediye edildi. Teşekkürler!`);
        }}
        onClose={() => setAsk(null)}
      >
        <strong className="text-text">{ask?.n} görev</strong> ({ask?.price}) kayıtlı kartınızdan (•••• 4821) ödenecek. Mahallenizdeki bir büyüğümüz bu görevi hediye olarak alacak.
      </ConfirmSheet>
    </>
  );
}
