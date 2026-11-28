import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, BadgeCheck, Camera, ChevronRight, Coffee, CreditCard, Footprints, GraduationCap, HandHeart, House, Loader2, Lock, MapPin, QrCode as QrIcon, Route, ShieldCheck, Star, Store, Wallet, X, Apple, Croissant, IdCard, Nfc, ScanFace, Ban } from "lucide-react";
import { Map, type Pin } from "@/components/Map";
import { QrCode } from "@/components/QrCode";
import { Button } from "@/components/ui/button";
import { List } from "@/components/ui/card";
import { ConfirmSheet } from "@/components/ui/confirm";
import { Sheet } from "@/components/ui/dialog";
import { CatIcon } from "@/components/category";
import { Plate } from "@/components/Plate";
import { CATEGORY, COUPONS, ELDERS, MERCHANTS, NEIGHBORHOODS, SCHOLARSHIP_GOAL, YOUTH_SHARE } from "@/data/seed";
import type { Coupon, LatLng, Task, Youth } from "@/data/types";
import { useApp } from "@/store/useApp";
import { cn, distKm, prefersReducedMotion, rememberCount, samplePhoto, shrinkImage, tl, useCountUp } from "@/lib/utils";
import { orderTour } from "@/lib/route";
import { areaNames, areaRings } from "@/data/areas";
import { CATEGORY_TIER, TIERS, canTake, facePhoto, isVerified, sampleIdCard, tierOf } from "@/lib/trust";

type Tab = "ana" | "gorev" | "tur" | "cuzdan";

const RADII = [0.5, 1, 1.5, 2, 2.5, 3];
const fmtKm = (km: number) => (km < 1 ? `${km * 1000} m` : `${String(km).replace(".", ",")} km`);

export default function YouthApp() {
  const [params, setParams] = useSearchParams();
  const neighborhoodId = useApp((s) => s.neighborhoodId);
  const youths = useApp((s) => s.youths);
  const me = youths.find((y) => y.neighborhoodId === neighborhoodId) ?? youths[0];
  const tasks = useApp((s) => s.tasks);
  const myWallet = useApp((s) => s.wallets[me.id]);
  if (myWallet) {
    rememberCount(`home-cash-${me.id}`, myWallet.cash);
    rememberCount(`home-pts-${me.id}`, myWallet.points);
    rememberCount(`wallet-cash-${me.id}`, myWallet.cash);
    rememberCount(`wallet-pts-${me.id}`, myWallet.points);
  }
  const mine = tasks.filter((t) => t.youthId === me.id && (t.status === "accepted" || t.status === "picked"));
  const paramTab = params.get("tab");
  const validParamTab: Tab | null =
    paramTab === "ana" || paramTab === "gorev" || paramTab === "tur" || paramTab === "cuzdan" ? paramTab : null;
  const [localTab, setLocalTab] = useState<Tab>(mine.length ? "tur" : "ana");
  const tab: Tab = validParamTab ?? localTab;
  const isDemo = params.get("demo") === "1";
  // Demo sahnesinde doğrulama ekranı atlanır ama kaydedilmez; normal uygulamada e-Devlet adımı her zaman görünür
  const verified = isDemo || isVerified(me);

  const selectTab = (next: Tab) => {
    setLocalTab(next);
    if (params.has("tab")) {
      const nextParams = new URLSearchParams(params);
      nextParams.delete("tab");
      setParams(nextParams, { replace: true });
    }
  };

  if (me.banned) return <Banned me={me} />;
  if (!verified && !isDemo) return <Onboarding me={me} />;

  return (
    <div className="flex min-h-dvh flex-col bg-bg pb-[calc(5rem+env(safe-area-inset-bottom))] text-[15px]">
      {tab === "ana" && <Home me={me} hasActive={mine.length > 0} goTour={() => selectTab("tur")} />}
      {tab === "gorev" && <Jobs me={me} hasActive={mine.length > 0} goTour={() => selectTab("tur")} />}
      {tab === "tur" && <Tour me={me} mine={mine} goJobs={() => selectTab("gorev")} />}
      {tab === "cuzdan" && <WalletView me={me} />}

      <nav className="fixed inset-x-0 bottom-0 z-[500] mx-auto grid max-w-[440px] grid-cols-4 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur">
        {(
          [
            ["ana", "Ana sayfa", House],
            ["gorev", "Görevler", Footprints],
            ["tur", "Turum", Route],
            ["cuzdan", "Cüzdan", Wallet],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            onClick={() => selectTab(id)}
            aria-current={tab === id ? "page" : undefined}
            className={cn("press flex h-14 flex-col items-center justify-center gap-0.5 text-[13px] font-semibold transition-colors", tab === id ? "text-primary" : "text-muted")}
          >
            <span className={cn("tab-pill relative grid h-7 w-14 place-items-center rounded-full transition-colors duration-200", tab === id && "bg-primary-soft")}>
              <Icon className="size-[18px]" strokeWidth={2.2} />
              {id === "tur" && mine.length > 0 && <span className="absolute right-3 top-0.5 size-2 rounded-full border-2 border-surface bg-accent" />}
            </span>
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

/* Harita + üstte yüzen çubuk + alttan kart (kurye uygulaması kalıbı) */
function MapScreen({ me, pins, route, children }: { me: Youth; pins: Pin[]; route?: LatLng[]; children: React.ReactNode }) {
  const nb = NEIGHBORHOODS.find((n) => n.id === me.neighborhoodId)!;
  return (
    <>
      <div className="relative h-[42dvh] min-h-[280px]">
        <Map center={me.coords} pins={pins} route={route} outlines={areaRings(me.neighborhoodId)} className="absolute inset-0" />
        <div className="absolute inset-x-3 top-3 z-[400] flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 rounded-full bg-surface py-1 pl-1 pr-3 shadow-float">
            <img src={facePhoto(me)} alt="" className="size-8 rounded-full object-cover" />
            <span className="text-sm font-semibold">{me.name.split(" ")[0]}</span>
            <span className="flex items-center gap-1 rounded-full bg-primary-soft px-2 py-0.5 text-[12px] font-semibold text-primary-dark">
              <span className="size-1.5 rounded-full bg-primary" /> Çevrimiçi
            </span>
          </div>
          <Plate size="sm">{nb.name.split(" ·")[0]} Mah.</Plate>
        </div>
      </div>
      <section className="relative z-[401] -mt-7 flex-1 rounded-t-3xl bg-bg px-4 pb-6 pt-2.5 shadow-[0_-8px_24px_-12px_rgb(27_29_34/0.18)]">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-line" />
        {children}
      </section>
    </>
  );
}

/* ---------------- Doğrulama: kimlik + selfie + e-Devlet ---------------- */
function VerifyCard({ ok, icon: Icon, title, sub, children }: { ok: boolean; icon: typeof IdCard; title: string; sub: string; children?: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-start gap-3">
        <span className={cn("grid size-10 shrink-0 place-items-center rounded-full", ok ? "bg-primary text-white" : "bg-sunken text-muted")}>
          {ok ? <BadgeCheck className="pop size-5" /> : <Icon className="size-5" />}
        </span>
        <div className="flex-1">
          <p className="font-semibold">{title}</p>
          <p className="text-sm text-muted">{sub}</p>
        </div>
      </div>
      {!ok && children}
    </div>
  );
}

function Onboarding({ me }: { me: Youth }) {
  const verify = useApp((s) => s.verifyYouth);
  const setPhoto = useApp((s) => s.setYouthPhoto);
  const [busy, setBusy] = useState<string | null>(null);
  const [codes, setCodes] = useState<Record<string, string>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [shot, setShot] = useState<string | null>(null);
  const docs = [
    { id: "ikametgah" as const, title: "Yerleşim yeri belgesi", sub: "Bu mahallede yaşadığını doğrular", code: "IKM-4F2A-91C7" },
    { id: "adliSicil" as const, title: "Adli sicil kaydı", sub: "Kaydının temiz olduğunu doğrular", code: "ASK-7B03-55E1" },
  ];
  const steps = ["kimlik", "selfie", "ikametgah", "adliSicil"] as const;
  const later = (id: string, ms: number, done: () => void) => {
    setBusy(id);
    setTimeout(() => {
      done();
      setBusy(null);
    }, ms);
  };
  const run = (id: "ikametgah" | "adliSicil", fallback: string) => {
    const value = (codes[id] ?? fallback).trim().toUpperCase();
    if (!/^[A-Z]{3}-[0-9A-F]{4}-[0-9A-F]{4}$/.test(value)) {
      setErrors((e) => ({ ...e, [id]: "Barkod geçersiz. e-Devlet belgesinin altındaki XXX-0000-0000 biçimindeki kodu girin." }));
      return;
    }
    setErrors((e) => ({ ...e, [id]: "" }));
    later(id, 1300, () => {
      verify(me.id, id);
      toast.success("e-Devlet barkodu doğrulandı");
    });
  };
  const readChip = () =>
    later("kimlik", 1600, () => {
      verify(me.id, "kimlik");
      toast.success("Kimlik çipi okundu", { description: `${me.name} · kimlik fotoğrafı alındı` });
    });
  const matchFace = () =>
    later("selfie", 1800, () => {
      setPhoto(me.id, shot!);
      verify(me.id, "selfie");
      toast.success("Yüz eşleşti · %97", { description: "Bu fotoğraf profil resmin oldu." });
    });

  return (
    <main className="rise flex min-h-dvh flex-col bg-bg px-5 pb-8 pt-5">
      <div className="flex items-center gap-2">
        <Link to="/" aria-label="Ana sayfaya dön" className="-ml-2 grid size-11 place-items-center rounded-full text-primary hover:bg-sunken">
          <ArrowLeft className="size-6" />
        </Link>
      </div>
      <div className="mt-6 flex gap-1.5">
        {steps.map((d) => (
          <span key={d} className={cn("h-1.5 flex-1 rounded-full", me.verified[d] ? "bg-primary" : "bg-line")} />
        ))}
      </div>
      <h1 className="mt-5 text-[28px] font-bold leading-tight tracking-tight">Selam {me.name.split(" ")[0]}, önce seni tanıyalım.</h1>
      <p className="mt-2 text-muted">Komşularımızın kapısını çalacaksın. Kim olduğunu dört adımda doğruluyoruz; belgeler saklanmaz, yalnızca sonuç kaydedilir.</p>
      <div className="mt-6 grid gap-3">
        <VerifyCard ok={me.verified.kimlik} icon={IdCard} title="Kimlik kartı" sub="Yeni kimlik kartının çipini telefona okut">
          <Button className="mt-3 w-full" disabled={busy === "kimlik"} onClick={readChip}>
            {busy === "kimlik" ? <Loader2 className="size-4 animate-spin" /> : <Nfc className="size-5" />}
            {busy === "kimlik" ? "Çip okunuyor, kartı çekme…" : "Kartı telefonun arkasına yaklaştır"}
          </Button>
        </VerifyCard>
        {me.verified.kimlik && !me.verified.selfie && (
          <img src={sampleIdCard(me.name)} alt="Okunan kimlik kartı" className="mx-auto w-3/4 rounded-xl border border-line" />
        )}

        <VerifyCard ok={me.verified.selfie} icon={ScanFace} title="Selfie ve profil fotoğrafı" sub="Kimlikteki fotoğrafla karşılaştırılır, profilinde görünür">
          {me.verified.kimlik ? (
            <div className="mt-3 grid gap-3">
              <ul className="grid gap-1 rounded-xl bg-sunken p-3 text-[13px] leading-snug text-muted">
                <li>• Yüzün tam ve net görünsün, ışığa dön</li>
                <li>• Gözlük, maske, şapka olmasın</li>
                <li>• Yaşlı komşular kapıda seni bu fotoğrafla tanıyacak</li>
              </ul>
              <label className="grid cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-bg text-muted">
                {shot ? (
                  <img src={shot} alt="Selfie" className="my-3 aspect-square w-40 rounded-full object-cover" />
                ) : (
                  <span className="flex h-36 flex-col items-center justify-center gap-2 font-semibold">
                    <Camera className="size-8" /> Selfie çek
                  </span>
                )}
                <input
                  type="file"
                  accept="image/*"
                  capture="user"
                  className="sr-only"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (f) setShot(await shrinkImage(f, 360));
                  }}
                />
              </label>
              {!shot && (
                <button type="button" className="min-h-[44px] text-sm font-semibold text-primary" onClick={() => setShot(facePhoto({ id: me.id }))}>
                  Kamera yok mu? Örnek fotoğraf kullan
                </button>
              )}
              {shot && (
                <Button disabled={busy === "selfie"} onClick={matchFace}>
                  {busy === "selfie" ? <Loader2 className="size-4 animate-spin" /> : <ScanFace className="size-5" />}
                  {busy === "selfie" ? "Canlılık ve yüz eşleşmesi…" : "Kimlikle karşılaştır"}
                </Button>
              )}
            </div>
          ) : (
            <p className="mt-2 text-[13px] text-muted">Önce kimlik kartını okut.</p>
          )}
        </VerifyCard>

        {docs.map((d) => (
          <VerifyCard key={d.id} ok={me.verified[d.id]} icon={ShieldCheck} title={d.title} sub={d.sub}>
            {me.verified.selfie ? (
              <>
                <div className="mt-3 flex gap-2">
                  <input
                    defaultValue={d.code}
                    onChange={(e) => setCodes((c) => ({ ...c, [d.id]: e.target.value }))}
                    aria-invalid={!!errors[d.id]}
                    aria-label={`${d.title} barkod numarası`}
                    className="h-12 min-w-0 flex-1 rounded-2xl bg-sunken px-4 font-mono text-sm tracking-wider outline-none focus:ring-2 focus:ring-primary"
                  />
                  <Button disabled={busy === d.id} onClick={() => run(d.id, d.code)}>
                    {busy === d.id ? <Loader2 className="size-4 animate-spin" /> : "Doğrula"}
                  </Button>
                </div>
                {errors[d.id] && <p className="mt-2 text-sm text-rose" role="alert">{errors[d.id]}</p>}
              </>
            ) : (
              <p className="mt-2 text-[13px] text-muted">e-Devlet barkodu, selfie adımından sonra açılır.</p>
            )}
          </VerifyCard>
        ))}
      </div>
      <div className="mt-5 rounded-2xl bg-primary-soft p-4 text-[14px] leading-snug text-primary-dark">
        <p className="font-semibold">Seviye 1 · {TIERS[0].name} olarak başlarsın</p>
        <p className="mt-1">{TIERS[0].rule} Görev yaptıkça rozet kazanır, seviye atlarsın.</p>
      </div>
      <p className="mt-auto flex items-start gap-2 pt-6 text-xs text-muted">
        <Lock className="mt-0.5 size-4 shrink-0" /> Demo: doğrulama simüle edilir. Gerçekte kimlik çipi NFC ile okunur, yüz eşleştirme ve e-Devlet belge doğrulama servisi kullanılır.
      </p>
    </main>
  );
}

/* Kapıda farklı kişi şikâyeti → hesap kapatılır */
function Banned({ me }: { me: Youth }) {
  return (
    <main className="rise flex min-h-dvh flex-col items-center bg-bg px-6 pb-8 pt-16 text-center">
      <span className="grid size-24 place-items-center rounded-full bg-rose-soft text-rose">
        <Ban className="size-12" />
      </span>
      <h1 className="mt-6 text-[26px] font-bold leading-tight">Hesabın kapatıldı</h1>
      <p className="mt-3 text-muted">
        Hizmet alan komşumuz kapıya profil fotoğrafındaki kişiden farklı birinin geldiğini bildirdi. Güvenlik kuralımız gereği hesabın kalıcı olarak kapatıldı.
      </p>
      <div className="mt-6 w-full rounded-2xl border border-line bg-surface p-4 text-left text-sm">
        <p className="font-semibold">{me.name}</p>
        <p className="text-muted">{me.banned?.reason}</p>
        <p className="mt-1 text-muted">{new Date(me.banned!.at).toLocaleString("tr-TR", { dateStyle: "medium", timeStyle: "short" })}</p>
      </div>
      <p className="mt-auto pt-6 text-xs text-muted">Bir hata olduğunu düşünüyorsan destek ekibine itiraz edebilirsin. Kayıtlar 30 gün saklanır.</p>
    </main>
  );
}

/* ---------------- Görevler: haritasız liste, görev yarıçapı ---------------- */
function nearby(tasks: Task[], me: Youth) {
  const km = me.radiusKm ?? 1;
  const open = tasks.filter((t) => t.status === "open" && t.neighborhoodId === me.neighborhoodId);
  const dist = (t: Task) => distKm(me.coords, ELDERS.find((e) => e.id === t.elderId)!.coords);
  const near = open.filter((t) => dist(t) <= km);
  return { km, inside: near.filter((t) => canTake(me, t.category)), locked: near.filter((t) => !canTake(me, t.category)), outside: open.filter((t) => dist(t) > km) };
}

export function RadiusPicker({ me }: { me: Youth }) {
  const setRadius = useApp((s) => s.setRadius);
  const km = me.radiusKm ?? 1;
  const pct = ((km - 0.5) / 2.5) * 100;
  return (
    <div>
      <div className="flex items-baseline justify-between">
        <span className="text-[28px] font-bold leading-none tracking-tight text-primary">{fmtKm(km)}</span>
        <span className="text-[13px] text-muted">yürüme: ~{Math.round(km * 13)} dk</span>
      </div>
      <input
        type="range"
        min={0.5}
        max={3}
        step={0.5}
        value={km}
        onChange={(e) => setRadius(me.id, +e.target.value)}
        aria-label="Görev yarıçapı"
        aria-valuetext={fmtKm(km)}
        className="radius-range mt-3 w-full"
        style={{ ["--fill" as string]: `${pct}%` }}
      />
      <div className="relative mx-[14px] mt-1 h-4 text-[12px] text-muted">
        {[0.5, 1, 2, 3].map((v) => (
          <span key={v} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: `${((v - 0.5) / 2.5) * 100}%` }}>
            {fmtKm(v)}
          </span>
        ))}
      </div>
    </div>
  );
}

function Jobs({ me, hasActive, goTour }: { me: Youth; hasActive: boolean; goTour: () => void }) {
  const tasks = useApp((s) => s.tasks);
  const accept = useApp((s) => s.acceptTour);
  const setRadius = useApp((s) => s.setRadius);
  const { km, inside, outside, locked } = nearby(tasks, me);
  const tour = orderTour(inside.slice(0, 4), me.coords);
  const earn = tour.reduce((n, t) => n + Math.round(t.fee * YOUTH_SHARE), 0);
  const minutes = tour.reduce((n, t) => n + CATEGORY[t.category].minutes, 0) - Math.max(0, tour.length - 1) * 5;
  const names = areaNames(me.neighborhoodId);
  const bigger = RADII.find((r) => r > km);

  return (
    <main className="rise px-4 pt-5">
      <h1 className="text-[24px] font-bold tracking-tight">Görevler</h1>
      <p className="mt-1 text-[14px] text-muted">
        Bölgen: {names.slice(0, 4).join(", ")}
        {names.length > 4 ? ` ve ${names.length - 4} mahalle daha` : ""}
      </p>
      <p className="mb-2 mt-5 text-[15px] font-semibold">Görev yarıçapı</p>
      <RadiusPicker me={me} />


      {tour.length > 0 ? (
        <section className="mt-5">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-[19px] font-bold leading-tight">Mahalle turu hazır</h2>
              <p className="text-sm text-muted">
                {fmtKm(km)} içinde {tour.length} iş tek rotada
              </p>
            </div>
            <span className="text-[19px] font-bold text-primary">{tl(earn)}</span>
          </div>
          <List className="mt-3">
            {tour.map((t, i) => (
              <JobRow key={t.id} t={t} i={i + 1} from={me.coords} />
            ))}
          </List>
          <p className="mt-3 text-[14px] text-muted">
            Yaklaşık {minutes} dakika yürüyüş, {tour.length * 20} burs puanı. Açık adres ve reçete turu kabul edince görünür.
          </p>
          {hasActive ? (
            <p className="mt-4 rounded-2xl bg-sunken px-4 py-3 text-center text-[14px] text-muted">Aktif turun bitince yeni tur alabilirsin.</p>
          ) : (
            <Button
              size="lg"
              className="mt-4 w-full"
              onClick={() => {
                accept(me.id, tour.map((t) => t.id));
                toast.success("Tur senin. Harita açılıyor.");
                goTour();
              }}
            >
              Turu kabul et · {tl(earn)}
            </Button>
          )}
        </section>
      ) : (
        <div className="mt-6 rounded-2xl border border-dashed border-line px-4 py-8 text-center">
          <Footprints className="mx-auto size-8 text-muted" />
          <p className="mt-2 font-semibold">{fmtKm(km)} içinde açık iş yok</p>
          <p className="text-sm text-muted">Yeni bir talep gelince bildirim göndereceğiz.</p>
        </div>
      )}

      {locked.length > 0 && (
        <div className="mt-4 flex items-start gap-3 rounded-2xl border border-line bg-surface px-4 py-3">
          <Lock className="mt-0.5 size-5 shrink-0 text-muted" />
          <p className="flex-1 text-[14px] leading-snug">
            Yakında <strong>{locked.length} iş</strong> daha var ama{" "}
            <strong>Seviye {Math.max(...locked.map((t) => CATEGORY_TIER[t.category]))}</strong> istiyor ({[...new Set(locked.map((t) => CATEGORY[t.category].label))].join(", ")}).
          </p>
        </div>
      )}

      {outside.length > 0 && bigger && (
        <button onClick={() => setRadius(me.id, bigger)} className="press mt-4 flex w-full items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-3 text-left">
          <MapPin className="size-5 text-primary" />
          <span className="flex-1 text-[15px]">
            Yarıçap dışında <strong>{outside.length} iş</strong> daha var
          </span>
          <span className="text-sm font-semibold text-primary">{fmtKm(bigger)} yap</span>
        </button>
      )}
    </main>
  );
}

/* ---------------- Ana sayfa ---------------- */
function Ring({ value, max }: { value: number; max: number }) {
  const r = 30;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 72 72" className="size-[76px]" aria-label={`Bu hafta ${value} / ${max} görev`}>
      <circle cx="36" cy="36" r={r} fill="none" stroke="rgb(255 255 255 / 0.18)" strokeWidth="7" />
      <circle cx="36" cy="36" r={r} fill="none" stroke="#f2b35b" strokeWidth="7" strokeLinecap="round" strokeDasharray={`${(c * value) / max} ${c}`} transform="rotate(-90 36 36)" />
      <text x="36" y="34" textAnchor="middle" fill="#fff" fontSize="17" fontWeight="700">
        {value}/{max}
      </text>
      <text x="36" y="48" textAnchor="middle" fill="rgb(255 255 255 / 0.8)" fontSize="9">
        bu hafta
      </text>
    </svg>
  );
}

function Home({ me, hasActive, goTour }: { me: Youth; hasActive: boolean; goTour: () => void }) {
  const wallet = useApp((s) => s.wallets[me.id]) ?? { cash: 0, points: 0, couponIds: [] };
  const animCash = useCountUp(wallet.cash, 1400, `home-cash-${me.id}`);
  const animPoints = useCountUp(wallet.points, 1400, `home-pts-${me.id}`);
  const [qr, setQr] = useState(false);
  const week = me.completed === 0 ? 0 : ((me.completed - 1) % 8) + 1;
  const stamp = me.completed % 3;
  // Ana sayfa kartı: her mahallede aynı ödül, mahallenin Kahve Durağı'ndan 3 yardıma bir kahve
  const promo = MERCHANTS.find((m) => m.neighborhoodId === me.neighborhoodId && m.supporter && m.kind === "Kahveci");
  const PromoIcon = !promo ? Store : promo.kind === "Kahveci" || promo.kind === "Kafe" ? Coffee : promo.kind.startsWith("Manav") ? Apple : promo.kind === "Fırın" ? Croissant : Store;
  const offerText = promo ? promo.offer.charAt(0).toLocaleLowerCase("tr-TR") + promo.offer.slice(1) : "bir ikram";
  const first = me.name.split(" ")[0];
  const news = [
    { tone: "bg-[#fbe3de] text-[#93301f]", icon: HandHeart, title: "Refakat haftası", text: "Refakat görevlerinde +10 burs puanı" },
    { tone: "bg-[#ddf0e4] text-[#145a36]", icon: Store, title: "Yeni destekçi esnaf", text: promo ? `${promo.name}: ${promo.offer}` : "Mahalle esnafından gençlere özel ikramlar" },
    { tone: "bg-[#fbeccb] text-[#744a05]", icon: GraduationCap, title: "Burs puanı", text: `${SCHOLARSHIP_GOAL.toLocaleString("tr-TR")} puanda sosyal sorumluluk belgesi` },
  ];
  return (
    <main className="rise pb-6">
      <section className="rounded-b-[28px] bg-[#2b6f52] px-5 pb-5 pt-6 text-white">
        <div className="flex items-center gap-3">
          <Link to="/genc/profil" aria-label="Profil" className="shrink-0">
            <img src={facePhoto(me)} alt="" className="size-11 rounded-full object-cover ring-2 ring-white/40" />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[19px] font-bold leading-tight">{me.name}</p>
            <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[12px] font-semibold">
              <ShieldCheck className="size-3.5" /> Seviye {tierOf(me).level} · {tierOf(me).name}
            </span>
          </div>
          <button onClick={() => setQr(true)} aria-label="Genç kimlik QR kodu" className="grid size-11 place-items-center rounded-full bg-white/15">
            <QrIcon className="size-6" />
          </button>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <Ring value={week} max={8} />
          <div className="grid flex-1 grid-cols-2 gap-3">
            <div>
              <p className="text-[13px] text-white/80">Bu ay</p>
              <p className="text-[26px] font-bold leading-tight">{tl(animCash)}</p>
            </div>
            <div>
              <p className="text-[13px] text-white/80">Burs puanı</p>
              <p className="text-[26px] font-bold leading-tight">{animPoints}</p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-center gap-3 rounded-2xl bg-white/10 p-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#f2b35b] text-[#3b2604]">
            <PromoIcon className="size-6" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[12px] text-white/80">{promo?.name ?? "Mahalle esnafı"}</p>
            <p className="text-[15px] font-semibold leading-snug">3 yardıma {offerText}</p>
            <div className="mt-2 flex gap-1" aria-label={`${stamp} / 3 yardım`}>
              {[0, 1, 2].map((i) => (
                <span key={i} className={cn("h-1.5 flex-1 rounded-full", i < stamp ? "bg-[#f2b35b]" : "bg-white/20")} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <div className="px-4">
        {hasActive && (
          <button onClick={goTour} className="press mt-4 flex w-full items-center gap-3 rounded-2xl bg-accent-soft px-4 py-3.5 text-left font-semibold text-accent-ink">
            <Route className="size-5" /> <span className="flex-1">Aktif turun var, haritayı aç</span> <ChevronRight className="size-5" />
          </button>
        )}

        <h2 className="mb-3 mt-6 text-[19px] font-bold">Haberler ve fırsatlar</h2>
        <div className="-mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-2">
          {news.map((n) => (
            <div key={n.title} className={cn("flex w-[84%] shrink-0 snap-start items-center gap-3.5 rounded-2xl p-4", n.tone)}>
              <span className="grid size-12 shrink-0 place-items-center rounded-full bg-white/80">
                <n.icon className="size-6" />
              </span>
              <span className="min-w-0 flex-1 text-left">
                <span className="block text-[16px] font-bold leading-snug">{n.title}</span>
                <span className="mt-0.5 block text-[14px] leading-snug opacity-90">{n.text}</span>
              </span>
            </div>
          ))}
        </div>
      </div>

      <Sheet open={qr} onOpenChange={setQr} title="Genç kimliğin">
        <div className="grid justify-items-center gap-3 text-center">
          <QrCode seed={me.id + "kimlik"} />
          <p className="text-[17px] font-semibold">
            {first} · e-Devlet doğrulamalı
          </p>
          <p className="text-sm text-muted">Esnaf ve yaşlı komşular bu kodu okutarak seni doğrulayabilir.</p>
        </div>
      </Sheet>
    </main>
  );
}

function JobRow({ t, i, from }: { t: Task; i: number; from: LatLng }) {
  const elder = ELDERS.find((e) => e.id === t.elderId)!;
  const m = Math.round(distKm(from, elder.coords) * 1000);
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <CatIcon c={t.category} />
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold">
          <span className="text-muted">{i}.</span> {t.title}
        </p>
        <p className="text-[13px] text-muted">
          {elder.short}, {elder.age} · {elder.mahalle ?? "Merkez"} · {m < 1000 ? `${m} m` : `${(m / 1000).toFixed(1)} km`}
        </p>
      </div>
      <div className="text-right">
        <p className="font-semibold">{tl(Math.round(t.fee * YOUTH_SHARE))}</p>
      </div>
    </div>
  );
}

/* ---------------- Turum ---------------- */
function Tour({ me, mine, goJobs }: { me: Youth; mine: Task[]; goJobs: () => void }) {
  const markPicked = useApp((s) => s.markPicked);
  const abandonTour = useApp((s) => s.abandonTour);
  const [deliverId, setDeliverId] = useState<string | null>(null);
  const [askAbandon, setAskAbandon] = useState(false);
  const ordered = useMemo(() => orderTour(mine, me.coords), [mine, me.coords]);
  const addresses = useApp((s) => s.prefs.addresses);

  const route: LatLng[] = [me.coords];
  const pins: Pin[] = [{ pos: me.coords, kind: "youth", label: "Sen" }];
  ordered.forEach((t, i) => {
    const shop = MERCHANTS.find((m) => m.id === t.pickupId);
    const elder = ELDERS.find((e) => e.id === t.elderId)!;
    if (shop && t.status === "accepted") {
      route.push(shop.coords);
      pins.push({ pos: shop.coords, kind: "shop", popup: shop.name });
    }
    route.push(elder.coords);
    pins.push({ pos: elder.coords, kind: "elder", label: String(i + 1) });
  });

  const deliverTask = mine.find((t) => t.id === deliverId);

  return (
    <MapScreen me={me} pins={pins} route={route}>
      {!mine.length ? (
        <div className="rise py-10 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-full bg-sunken text-muted">
            <Route className="size-7" />
          </span>
          <p className="mt-3 text-lg font-semibold">Aktif turun yok</p>
          <p className="text-sm text-muted">Görevler sekmesinden açık işlere göz at, tek dokunuşla tura katıl.</p>
        </div>
      ) : (
        <div className="rise">
          <div className="flex items-baseline justify-between px-1">
            <h1 className="text-[22px] font-bold tracking-tight">Turun · {mine.length} durak</h1>
            <span className="text-sm font-semibold text-primary">{tl(mine.reduce((n, t) => n + Math.round(t.fee * YOUTH_SHARE), 0))}</span>
          </div>
          <ol className="mt-3 grid gap-3">
            {ordered.map((t, i) => {
              const elder = ELDERS.find((e) => e.id === t.elderId)!;
              const addr = addresses[elder.id] ?? elder.address;
              const shop = MERCHANTS.find((m) => m.id === t.pickupId);
              const needsPick = shop && t.status === "accepted";
              return (
                <li key={t.id} className="rounded-2xl border border-line bg-surface p-4">
                  <div className="flex items-center gap-3">
                    <CatIcon c={t.category} />
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold">
                        <span className="text-muted">{i + 1}.</span> {t.title}
                      </p>
                      <p className="text-[13px] text-muted">{elder.short}</p>
                    </div>
                  </div>
                  <div className="mt-3 grid gap-1.5 rounded-xl bg-sunken p-3 text-[14px]">
                    <p className="flex gap-2">
                      <MapPin className="size-4 shrink-0 text-primary" /> {addr}
                    </p>
                    <p className="flex gap-2">
                      <Lock className="size-4 shrink-0 text-primary" /> {t.detail}
                    </p>
                    <p className="text-[13px] text-muted">Teslimatta otomatik silinir.</p>
                  </div>
                  {needsPick ? (
                    <div className="mt-3 flex items-center gap-3">
                      <p className="flex flex-1 items-center gap-2 text-sm text-muted">
                        <Store className="size-4" /> {shop.name}
                      </p>
                      <Button
                        variant="tint"
                        onClick={() => {
                          markPicked(t.id);
                          toast("Sanal kartla ödendi", { description: `${shop.name} · tek kullanımlık kart kapandı` });
                        }}
                      >
                        <CreditCard className="size-4" /> Aldım, öde
                      </Button>
                    </div>
                  ) : (
                    <Button className="mt-3 w-full" onClick={() => setDeliverId(t.id)}>
                      Kapıdayım, teslim et
                    </Button>
                  )}
                </li>
              );
            })}
          </ol>
          <Button variant="soft" className="mt-4 w-full text-rose hover:bg-rose-soft/60" onClick={() => setAskAbandon(true)}>
            <X className="size-4" /> Turdan vazgeç
          </Button>
        </div>
      )}
      <Sheet open={!!deliverTask} onOpenChange={(o) => !o && setDeliverId(null)} title="Kapıdan teslim">
        {deliverTask && <Deliver task={deliverTask} onDone={() => setDeliverId(null)} />}
      </Sheet>
      <ConfirmSheet
        open={askAbandon}
        title="Turdan vazgeçilsin mi?"
        confirmLabel="Evet, turdan vazgeç"
        destructive
        onConfirm={() => {
          abandonTour(me.id);
          toast("Turdan vazgeçildi, görevler açık listeye döndü");
          goJobs();
        }}
        onClose={() => setAskAbandon(false)}
      >
        Aktif turundaki {mine.length} görev açık listeye geri dönecek, mahalledeki diğer gençler kabul edebilecek.
      </ConfirmSheet>
    </MapScreen>
  );
}

function Deliver({ task, onDone }: { task: Task; onDone: () => void }) {
  const deliver = useApp((s) => s.deliver);
  const [photo, setPhoto] = useState<string | null>(null);
  const [wiping, setWiping] = useState(false);
  const elder = ELDERS.find((e) => e.id === task.elderId)!;
  const finishDelivery = () => {
    if (!photo || wiping) return;
    if (prefersReducedMotion()) {
      deliver(task.id, photo);
      toast.success(`+${tl(Math.round(task.fee * YOUTH_SHARE))} kazandın`, { description: "Adres ve reçete bilgisi telefonundan silindi (KVKK)." });
      onDone();
      return;
    }
    setWiping(true);
    window.setTimeout(() => {
      deliver(task.id, photo);
      toast.success(`+${tl(Math.round(task.fee * YOUTH_SHARE))} kazandın`, { description: "Adres ve reçete bilgisi telefonundan silindi (KVKK)." });
      onDone();
    }, 520);
  };
  return (
    <div className="grid gap-4">
      <div className="flex flex-col items-center gap-3 rounded-2xl bg-sunken p-4 text-center">
        <p className="text-sm text-muted">{elder.short} kapıda bu kodu soracak</p>
        <Plate>{task.doorCode}</Plate>
      </div>
      <div className="relative overflow-hidden rounded-2xl border border-line bg-surface px-4 py-3 text-sm">
        <div className={cn(wiping && "kvkk-wipe-out")}>
          <p className="text-[12px] font-semibold text-muted">Geçici teslimat bilgisi (teslimatta silinir)</p>
          <p className="mt-0.5 font-medium text-text">{elder.address}</p>
          {task.detail && <p className="mt-0.5 text-muted">{task.detail}</p>}
        </div>
        {wiping && (
          <div className="kvkk-seal-in absolute inset-0 flex items-center gap-2.5 bg-primary-soft px-4 text-sm font-semibold text-primary-dark">
            <ShieldCheck className="size-5 shrink-0" />
            <span>KVKK: Açık adres ve reçete silindi</span>
          </div>
        )}
      </div>
      <label className="grid cursor-pointer place-items-center overflow-hidden rounded-2xl border-2 border-dashed border-line bg-surface text-muted">
        {photo ? (
          <img src={photo} alt="Teslimat fotoğrafı" className="h-48 w-full object-cover" />
        ) : (
          <span className="flex h-40 flex-col items-center justify-center gap-2 font-semibold">
            <Camera className="size-8" /> Kapıda fotoğraf çek
          </span>
        )}
        <input
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          disabled={wiping}
          onChange={async (e) => {
            const f = e.target.files?.[0];
            if (f) setPhoto(await shrinkImage(f));
          }}
        />
      </label>
      {!photo && (
        <button type="button" className="inline-flex min-h-[44px] w-full items-center justify-center text-sm font-semibold text-primary" onClick={() => setPhoto(samplePhoto())}>
          Kamera yok mu? Örnek fotoğraf kullan
        </button>
      )}
      <Button size="lg" disabled={!photo || wiping} onClick={finishDelivery}>
        <ShieldCheck className="size-5" /> {wiping ? "Bilgiler siliniyor…" : "Teslimatı tamamla"}
      </Button>
    </div>
  );
}

/* ---------------- Cüzdan ---------------- */
function WalletView({ me }: { me: Youth }) {
  const wallet = useApp((s) => s.wallets[me.id]) ?? { cash: 0, points: 0, couponIds: [] };
  const animCash = useCountUp(wallet.cash, 460, `wallet-cash-${me.id}`);
  const animPoints = useCountUp(wallet.points, 460, `wallet-pts-${me.id}`);
  const shops = MERCHANTS.filter((m) => m.neighborhoodId === me.neighborhoodId && m.offer);
  const coupons = COUPONS.filter((c) => wallet.couponIds.includes(c.id));
  const [month] = useState(() => new Intl.DateTimeFormat("tr-TR", { month: "long" }).format(new Date()));
  const [open, setOpen] = useState<Coupon | null>(null);
  const [tearingId, setTearingId] = useState<string | null>(null);
  const redeem = useApp((s) => s.redeemCoupon);
  // son 4 haftanın kazancı (demo: ay toplamına oranla dağıtılır, son hafta canlı)
  const weeks = [0.22, 0.31, 0.19].map((r) => Math.round(animCash * r));
  weeks.push(Math.max(0, animCash - weeks.reduce((a, b) => a + b, 0)));
  const peak = Math.max(...weeks, 1);
  const [statsOpen, setStatsOpen] = useState(false);
  const toGoal = Math.max(0, SCHOLARSHIP_GOAL - wallet.points);
  return (
    <main className="rise px-5 pt-5">
      <div className="flex items-center justify-between">
        <h2 className="text-[24px] font-bold tracking-tight">Cüzdan</h2>

      </div>

      <section className="mt-4 rounded-2xl bg-[#2b6f52] px-4 pb-3 pt-4 text-white">
        <h1 className="text-[14px] text-white/80 first-letter:uppercase">{month} kazancın</h1>
        <div className="mt-1 flex items-center justify-between gap-2">
          <p className="text-[32px] font-bold leading-none tracking-tight">{tl(animCash)}</p>
          <p className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1 text-[13px]">
          <span className="size-1.5 rounded-full bg-[#f2b35b]" /> Bu hafta {tl(weeks[3])}
          </p>
        </div>
        <button
          onClick={() => setStatsOpen((o) => !o)}
          aria-expanded={statsOpen}
          aria-controls="haftalik"
          className="mt-3 flex w-full items-center justify-between border-t border-white/15 pt-2.5 text-left text-[14px] font-semibold"
        >
          Haftalık dağılım
          <ChevronRight className={cn("size-5 transition-transform duration-300", statsOpen && "rotate-90")} />
        </button>
        <div id="haftalik" className={cn("grid transition-[grid-template-rows] duration-300 ease-out", statsOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
          <ul className="grid gap-2.5 overflow-hidden" aria-label="Son 4 haftanın kazancı">
            {weeks.map((w, i) => (
              <li key={i} className={cn("grid grid-cols-[64px_1fr_56px] items-center gap-3 text-[13px]", i === 0 && "pt-3")}>
                <span className={i === 3 ? "font-semibold" : "text-white/75"}>{i === 3 ? "Bu hafta" : `${i + 1}. hafta`}</span>
                <span className="h-1.5 overflow-hidden rounded-full bg-white/12">
                  <span className={cn("block h-full rounded-full", i === 3 ? "bg-[#f2b35b]" : "bg-white/45")} style={{ width: `${Math.max(6, (w / peak) * 100)}%` }} />
                </span>
                <span className={cn("text-right", i === 3 ? "font-semibold" : "text-white/80")}>{tl(w)}</span>
              </li>
            ))}
            <li className="pb-1 text-[12px] text-white/70">Teslimattan hemen sonra hesabına geçer. Nakit taşımazsın.</li>
          </ul>
        </div>
      </section>

      <section className="mt-2.5 rounded-2xl bg-[#fbeccb] px-4 py-3 text-[#4a2f03]">
        <div className="flex items-center gap-3">
          <GraduationCap className="size-5 shrink-0" />
          <p className="flex-1 text-[14px] font-medium">Burs puanı</p>
          <p className="text-[18px] font-bold">{animPoints}</p>
        </div>
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/70">
          <div className="h-full rounded-full bg-[#b07a12] transition-[width] duration-500 ease-out" style={{ width: `${Math.min(100, (animPoints / SCHOLARSHIP_GOAL) * 100)}%` }} />
        </div>
        <p className="mt-1.5 text-[12px]">{toGoal > 0 ? `Sosyal sorumluluk belgesine ${toGoal} puan kaldı` : "Sosyal sorumluluk belgen hazır"}</p>
      </section>

      <div className="mt-2.5 grid grid-cols-2 gap-2.5">
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#ddf0e4] px-3.5 py-3 text-[#145a36]">
          <Footprints className="size-5 shrink-0" />
          <p className="text-[18px] font-bold leading-none">{me.completed}</p>
          <p className="text-[12px] leading-tight">görev</p>
        </div>
        <div className="flex items-center gap-2.5 rounded-2xl bg-[#fbe3de] px-3.5 py-3 text-[#93301f]">
          <Star className="size-5 shrink-0 fill-current" />
          <p className="text-[18px] font-bold leading-none">{me.rating.toLocaleString("tr-TR", { minimumFractionDigits: 1 })}</p>
          <p className="text-[12px] leading-tight">komşu puanı</p>
        </div>
      </div>

      <h2 className="mt-5 text-[19px] font-bold">Kuponların</h2>
      <div className="mt-3 grid gap-3">
        {coupons.map((c) => {
          const tearing = tearingId === c.id;
          return (
            <div
              key={c.id}
              className={cn("ticket flex rounded-2xl text-white", tearing ? "ticket-tearing" : "bg-primary")}
              style={{ ["--stub" as string]: "calc(100% - 84px)" }}
            >
              <div className={cn("min-w-0 flex-1 px-4 py-3.5", tearing && "ticket-body-tear rounded-l-2xl bg-primary")}>
                <p className="text-[12px] font-medium text-white/95">{c.from}</p>
                <p className="mt-0.5 text-[18px] font-semibold leading-tight">{c.text}</p>
              </div>
              <button
                type="button"
                disabled={tearing}
                onClick={() => setOpen(c)}
                className={cn(
                  "w-[84px] shrink-0 border-l-2 border-dashed border-white/50 text-[14px] font-semibold hover:bg-white/10",
                  tearing && "ticket-stub-tear rounded-r-2xl bg-primary",
                )}
              >
                Kullan
              </button>
            </div>
          );
        })}
        {!coupons.length && <p className="text-muted">Teslimat yaptıkça esnaf kuponları burada birikir.</p>}
      </div>
      <Sheet open={!!open} onOpenChange={(o) => !o && setOpen(null)} title={open?.from ?? ""}>
        {open && (
          <div className="grid justify-items-center gap-4 text-center">
            <p className="text-[20px] font-semibold">{open.text}</p>
            <QrCode seed={open.id + me.id} />
            <p className="font-mono text-[22px] font-bold tracking-[0.2em]">MG-{open.id.toUpperCase()}-{me.id.slice(2, 5).toUpperCase()}</p>
            <p className="text-sm text-muted">Kasada bu kodu gösterin. Kupon bir kez kullanılabilir.</p>
            <Button
              size="lg"
              className="w-full"
              onClick={() => {
                const couponId = open.id;
                setOpen(null);
                if (prefersReducedMotion()) {
                  redeem(me.id, couponId);
                  toast.success("Kupon kullanıldı. Afiyet olsun!");
                  return;
                }
                setTearingId(couponId);
                window.setTimeout(() => {
                  redeem(me.id, couponId);
                  setTearingId((cur) => (cur === couponId ? null : cur));
                  toast.success("Kupon kullanıldı. Afiyet olsun!");
                }, 500);
              }}
            >
              Kasada okutuldu
            </Button>
          </div>
        )}
      </Sheet>

      <List className="mt-8 px-4">
        <Link to="/esnaf" className="flex items-center gap-3 py-3.5">
          <Store className="size-5" />
          <span className="flex-1 font-semibold">Destekçi esnaf</span>
          <span className="text-sm text-muted">{shops.length} ödül</span>
          <ChevronRight className="size-4" />
        </Link>

      </List>
    </main>
  );
}
