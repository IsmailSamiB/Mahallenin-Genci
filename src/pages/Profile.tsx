import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Bell, Camera, Check, Loader2, ScanFace, ChevronRight, CreditCard, GraduationCap, LogOut, MapPin, Pencil, Phone, Search, Star, Store } from "lucide-react";
import { AppBar } from "@/components/AppBar";
import { RadiusPicker } from "@/roles/youth/YouthApp";
import { Button } from "@/components/ui/button";
import { List } from "@/components/ui/card";
import { Sheet } from "@/components/ui/dialog";
import {
  DEPARTMENT_CATEGORIES,
  GRADE_CATEGORIES,
  UNIVERSITY_CATEGORIES,
  formatEducation,
  parseEducation,
  type OptionCategory,
} from "@/data/education";
import { ELDERS, NEIGHBORHOODS } from "@/data/seed";
import { CARDS, useApp } from "@/store/useApp";
import { cn, shrinkImage, trGen } from "@/lib/utils";
import { TIERS, badgesOf, facePhoto, nextStep, tierOf } from "@/lib/trust";

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("");

function Row({ icon: Icon, label, value, to, onClick }: { icon: typeof Bell; label: string; value?: string; to?: string; onClick?: () => void }) {
  const inner = (
    <>
      <Icon className="size-5 shrink-0 text-muted" />
      <span className="flex-1">{label}</span>
      {value && <span className="min-w-0 truncate text-sm text-muted">{value}</span>}
      {(to || onClick) && <ChevronRight className="size-4 shrink-0 text-muted/60 transition-transform group-active:translate-x-1" />}
    </>
  );
  if (to)
    return (
      <Link to={to} className="tap group flex min-h-[52px] items-center gap-3 px-4 py-3.5 hover:bg-sunken/60">
        {inner}
      </Link>
    );
  if (onClick)
    return (
      <button type="button" onClick={onClick} className="tap group flex min-h-[52px] w-full items-center gap-3 px-4 py-3.5 text-left hover:bg-sunken/60">
        {inner}
      </button>
    );
  return <div className="flex items-center gap-3 px-4 py-3.5">{inner}</div>;
}

const field = "w-full rounded-2xl bg-sunken px-4 py-3 text-[15px] outline-none focus:ring-2 focus:ring-primary";

function Toggle({ label, sub, on, onChange }: { label: string; sub?: string; on: boolean; onChange: (v: boolean) => void }) {
  return (
    <button type="button" role="switch" aria-checked={on} onClick={() => onChange(!on)} className="tap flex min-h-[56px] w-full items-center gap-3 px-4 py-3 text-left">
      <span className="flex-1">
        <span className="block text-[15px] font-medium">{label}</span>
        {sub && <span className="block text-[13px] text-muted">{sub}</span>}
      </span>
      <span className={cn("relative h-7 w-12 shrink-0 rounded-full transition-colors", on ? "bg-primary" : "bg-line")}>
        <span className={cn("absolute top-1 size-5 rounded-full bg-white shadow transition-transform duration-300 ease-[cubic-bezier(.34,1.56,.64,1)]", on ? "translate-x-6" : "translate-x-1")} />
      </span>
    </button>
  );
}

/** Bildirim tercihleri: anahtarlar varsayılan olarak açık */
function NotifySheet({ open, onOpenChange, items }: { open: boolean; onOpenChange: (o: boolean) => void; items: { key: string; label: string; sub: string }[] }) {
  const notify = useApp((s) => s.prefs.notify);
  const setPrefs = useApp((s) => s.setPrefs);
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="Bildirimler">
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
        {items.map((it) => (
          <Toggle
            key={it.key}
            label={it.label}
            sub={it.sub}
            on={notify[it.key] ?? true}
            onChange={(v) => setPrefs((p) => ({ ...p, notify: { ...p.notify, [it.key]: v } }))}
          />
        ))}
      </div>
    </Sheet>
  );
}

function notifySummary(notify: Record<string, boolean>, items: { key: string; label: string }[]) {
  const on = items.filter((it) => notify[it.key] ?? true);
  if (on.length === items.length) return "Hepsi açık";
  if (on.length === 0) return "Kapalı";
  return `${on.length} / ${items.length} açık`;
}

const FAMILY_NOTIFY = [
  { key: "aile.teslimat", label: "Teslimat", sub: "Genç yola çıkınca ve teslim edince" },
  { key: "aile.fis", label: "Fiş ve fotoğraf", sub: "Teslimat fotoğrafı ve harcama fişi" },
  { key: "aile.rutin", label: "Rutin hatırlatma", sub: "Rutin görev açılmadan bir gün önce" },
  { key: "aile.ozet", label: "Haftalık özet", sub: "Pazar akşamı kısa rapor" },
];
const YOUTH_NOTIFY = [
  { key: "genc.gorev", label: "Yakında yeni görev", sub: "Yarıçapındaki yeni talepler" },
  { key: "genc.kupon", label: "Kupon ve ödüller", sub: "Destekçi esnaftan yeni kupon" },
  { key: "genc.burs", label: "Burs puanı", sub: "Hedefe yaklaşınca haber ver" },
];

function Head({ name, sub, tone, photo, onPhoto }: { name: string; sub: string; tone: string; photo?: string; onPhoto?: () => void }) {
  return (
    <div className="flex flex-col items-center px-4 pb-2 pt-6 text-center">
      {photo && onPhoto ? (
        <button type="button" onClick={onPhoto} aria-label="Profil fotoğrafını değiştir" className="relative rounded-full">
          <img src={photo} alt={`${name} profil fotoğrafı`} className="size-24 rounded-full object-cover ring-4 ring-primary-soft" />
          <span className="absolute -bottom-1 -right-1 grid size-9 place-items-center rounded-full border-2 border-bg bg-primary text-white">
            <Camera className="size-4" />
          </span>
        </button>
      ) : photo ? (
        <img src={photo} alt={`${name} profil fotoğrafı`} className="size-24 rounded-full object-cover ring-4 ring-primary-soft" />
      ) : (
        <span className={`grid size-24 place-items-center rounded-full text-3xl font-semibold ${tone}`}>{initials(name)}</span>
      )}
      <h2 className="mt-3 text-[22px] font-bold">{name}</h2>
      <p className="text-sm text-muted">{sub}</p>
    </div>
  );
}

type EduField = "university" | "department" | "grade";

const EDU_PICKERS: Record<EduField, { title: string; placeholder: string; categories: OptionCategory[] }> = {
  university: { title: "Üniversite seç", placeholder: "Üniversite ara…", categories: UNIVERSITY_CATEGORIES },
  department: { title: "Bölüm seç", placeholder: "Bölüm ara…", categories: DEPARTMENT_CATEGORIES },
  grade: { title: "Sınıf seç", placeholder: "Sınıf ara…", categories: GRADE_CATEGORIES },
};

type YouthT = ReturnType<typeof useApp.getState>["youths"][number];

function TierCard({ me }: { me: YouthT }) {
  const tier = tierOf(me);
  const next = nextStep(me);
  const badges = badgesOf(me);
  const [open, setOpen] = useState(false);
  return (
    <div className="rounded-2xl border border-line bg-surface p-4">
      <div className="flex items-center gap-3">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-primary text-[20px] font-bold text-white">{tier.level}</span>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] text-muted">Güven seviyesi</p>
          <p className="text-[18px] font-bold leading-tight">{tier.name}</p>
        </div>
        <button type="button" onClick={() => setOpen(true)} className="min-h-[44px] px-2 text-sm font-semibold text-primary">
          Seviyeler
        </button>
      </div>
      <p className="mt-2 text-[14px] text-muted">{tier.rule}</p>
      {next ? (
        <div className="mt-3">
          <div className="flex justify-between text-[13px]">
            <span className="font-semibold">Sonraki: {next.tier.name}</span>
            <span className="text-muted">{next.left.join(" · ")}</span>
          </div>
          <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sunken">
            <div className="h-full rounded-full bg-primary" style={{ width: `${next.pct}%` }} />
          </div>
        </div>
      ) : (
        <p className="mt-3 rounded-xl bg-primary-soft px-3 py-2 text-[13px] font-semibold text-primary-dark">En üst seviyedesin. Ailelerin en çok güvendiği gençlerdensin.</p>
      )}
      <p className="mb-2 mt-4 text-[15px] font-semibold">
        Rozetler · {badges.filter((b) => b.earned).length}/{badges.length}
      </p>
      <div className="grid grid-cols-3 gap-2">
        {badges.map((b) => (
          <div
            key={b.id}
            title={b.hint}
            className={cn("flex flex-col items-center gap-1 rounded-xl px-1 py-2.5 text-center", b.earned ? "bg-primary-soft text-primary-dark" : "bg-sunken text-muted opacity-60")}
          >
            <b.icon className="size-6" />
            <span className="text-[12px] font-semibold leading-tight">{b.label}</span>
          </div>
        ))}
      </div>
      <Sheet open={open} onOpenChange={setOpen} title="Güven seviyeleri">
        <div className="grid gap-3">
          {TIERS.map((t) => (
            <div key={t.level} className={cn("rounded-2xl border p-4", t.level === tier.level ? "border-primary bg-primary-soft" : "border-line")}>
              <p className="font-bold">
                Seviye {t.level} · {t.name}
              </p>
              <p className="mt-1 text-sm">{t.rule}</p>
              <p className="mt-1 text-[13px] text-muted">Şart: {t.need}</p>
            </div>
          ))}
          <p className="text-[13px] text-muted">Hizmet alan komşu kapıya farklı birinin geldiğini bildirirse hesap anında kapatılır.</p>
        </div>
      </Sheet>
    </div>
  );
}

/* Profil fotoğrafını sonradan değiştirme: yeni fotoğraf da kimlikle eşleşmeden kaydedilmez */
function PhotoSheet({ me, open, onOpenChange }: { me: YouthT; open: boolean; onOpenChange: (o: boolean) => void }) {
  const setPhoto = useApp((s) => s.setYouthPhoto);
  const [shot, setShot] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const close = (o: boolean) => {
    onOpenChange(o);
    if (!o) {
      setShot(null);
      setBusy(false);
    }
  };
  const save = () => {
    setBusy(true);
    setTimeout(() => {
      setPhoto(me.id, shot!);
      toast.success("Yeni fotoğraf kimliğinle eşleşti", { description: "Profilin ve yaşlıların gördüğü fotoğraf güncellendi." });
      close(false);
    }, 1600);
  };
  return (
    <Sheet open={open} onOpenChange={close} title="Profil fotoğrafı">
      <div className="grid gap-3">
        <div className="flex items-center justify-center gap-4">
          <img src={facePhoto(me)} alt="Şu anki fotoğraf" className={cn("size-20 rounded-full object-cover", shot && "opacity-50")} />
          {shot && (
            <>
              <ChevronRight className="size-5 text-muted" />
              <img src={shot} alt="Yeni fotoğraf" className="size-24 rounded-full object-cover ring-4 ring-primary-soft" />
            </>
          )}
        </div>
        <ul className="grid gap-1 rounded-xl bg-sunken p-3 text-[13px] leading-snug text-muted">
          <li>• Yüzün tam ve net görünsün, gözlük, maske, şapka olmasın</li>
          <li>• Yeni fotoğraf da kimliğinle karşılaştırılır, eşleşmezse kaydedilmez</li>
          <li>• Yaşlı komşular kapıda seni bu fotoğrafla tanır</li>
        </ul>
        <label className="press flex min-h-[52px] cursor-pointer items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-line font-semibold text-primary">
          <Camera className="size-5" /> {shot ? "Yeniden çek" : "Yeni selfie çek"}
          <input
            type="file"
            accept="image/*"
            capture="user"
            className="sr-only"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setShot(await shrinkImage(f, 360));
              e.target.value = "";
            }}
          />
        </label>
        {!shot && (
          <button type="button" className="min-h-[44px] text-sm font-semibold text-primary" onClick={() => setShot(facePhoto({ id: me.id }))}>
            Kamera yok mu? Örnek fotoğraf kullan
          </button>
        )}
        {shot && (
          <Button disabled={busy} onClick={save}>
            {busy ? <Loader2 className="size-4 animate-spin" /> : <ScanFace className="size-5" />}
            {busy ? "Yüz eşleşmesi kontrol ediliyor…" : "Kimlikle karşılaştır ve kaydet"}
          </Button>
        )}
      </div>
    </Sheet>
  );
}

export function YouthProfile() {
  const nbId = useApp((s) => s.neighborhoodId);
  const me = useApp((s) => s.youths.find((y) => y.neighborhoodId === nbId))!;
  const setYouthSchool = useApp((s) => s.setYouthSchool);
  const wallet = useApp((s) => s.wallets[me.id]);
  const nb = NEIGHBORHOODS.find((n) => n.id === me.neighborhoodId)!;
  const [eduOpen, setEduOpen] = useState(false);
  const [edu, setEdu] = useState(() => parseEducation(me.school));
  const [picking, setPicking] = useState<EduField | null>(null);
  const [activeCat, setActiveCat] = useState<string>("");
  const [query, setQuery] = useState("");
  const [notifyOpen, setNotifyOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const notify = useApp((s) => s.prefs.notify);

  const openEdu = () => {
    setEdu(parseEducation(me.school));
    setPicking(null);
    setQuery("");
    setEduOpen(true);
  };

  const openPicker = (field: EduField) => {
    const cats = EDU_PICKERS[field].categories;
    const current = edu[field];
    const matched = cats.find((c) => c.items.includes(current))?.category ?? cats[0].category;
    setActiveCat(matched);
    setQuery("");
    setPicking(field);
  };

  const pickValue = (field: EduField, val: string) => {
    setEdu((prev) => ({ ...prev, [field]: val }));
    setPicking(null);
    setQuery("");
  };

  const saveEdu = () => {
    const next = formatEducation(edu);
    setYouthSchool(me.id, next);
    setEduOpen(false);
    setPicking(null);
    toast.success(next ? "Eğitim bilgisi güncellendi" : "Eğitim bilgisi temizlendi");
  };

  const picker = picking ? EDU_PICKERS[picking] : null;
  const q = query.trim().toLocaleLowerCase("tr-TR");
  const pickerItems = picker
    ? q
      ? picker.categories.flatMap((c) => c.items.filter((item) => item.toLocaleLowerCase("tr-TR").includes(q)))
      : picker.categories.find((c) => c.category === activeCat)?.items ?? picker.categories[0].items
    : [];

  return (
    <div className="min-h-dvh bg-bg pb-10">
      <AppBar title="Profil" />
      <Head name={me.name} sub={`${me.age} yaşında · ${nb.name}, ${nb.district}`} tone="bg-accent-soft text-accent-ink" photo={facePhoto(me)} onPhoto={() => setPhotoOpen(true)} />
      <PhotoSheet me={me} open={photoOpen} onOpenChange={setPhotoOpen} />
      <div className="mx-4 mt-4 grid grid-cols-3 divide-x divide-line rounded-2xl bg-surface py-3 text-center border border-line">
        <div>
          <p className="flex items-center justify-center gap-1 text-lg font-bold">
            <Star className="size-4 fill-accent text-accent" /> {me.rating}
          </p>
          <p className="text-xs text-muted">Puan</p>
        </div>
        <div>
          <p className="text-lg font-bold">{me.completed}</p>
          <p className="text-xs text-muted">Görev</p>
        </div>
        <div>
          <p className="text-lg font-bold">{wallet?.points ?? 0}</p>
          <p className="text-xs text-muted">Burs puanı</p>
        </div>
      </div>
      <div className="mt-5 grid gap-5 px-4">
        <TierCard me={me} />
        <div>
          <p className="mb-2 text-[17px] font-semibold">Görev yarıçapı</p>
          <RadiusPicker me={me} />
          <p className="mt-2 text-[13px] text-muted">Bu mesafedeki işler sana önerilir.</p>
        </div>
        <List>
          <button
            type="button"
            onClick={openEdu}
            className="flex min-h-[52px] w-full items-center gap-3 px-4 py-3 text-left hover:bg-sunken/60"
          >
            <GraduationCap className="size-5 shrink-0 text-muted" />
            <span className={me.school.trim() ? "min-w-0 flex-1 truncate" : "min-w-0 flex-1 text-muted"}>
              {me.school.trim() || "Eğitim bilgisi ekle"}
            </span>
            <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-primary">
              <Pencil className="size-3.5" /> Düzenle
            </span>
          </button>
        </List>
        <Sheet
          open={eduOpen}
          onOpenChange={(o) => {
            setEduOpen(o);
            if (!o) setPicking(null);
          }}
          title={picker ? picker.title : "Eğitim bilgisi"}
        >
          {picker && picking ? (
            <div className="grid gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setPicking(null);
                    setQuery("");
                  }}
                  aria-label="Geri"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-sunken text-text hover:bg-line"
                >
                  <ArrowLeft className="size-5" />
                </button>
                <div className="relative flex-1">
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder={picker.placeholder}
                    className="h-11 w-full rounded-xl bg-sunken pl-10 pr-3.5 text-[14px] outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              {!q && (
                <div role="tablist" aria-label="Kategori seçimi" className="-mx-1 flex gap-1.5 overflow-x-auto px-1 pb-1">
                  {picker.categories.map((c) => (
                    <button
                      key={c.category}
                      type="button"
                      role="tab"
                      aria-selected={activeCat === c.category}
                      onClick={() => setActiveCat(c.category)}
                      className={cn(
                        "min-h-[40px] shrink-0 rounded-full px-3.5 text-[13px] font-semibold transition-colors",
                        activeCat === c.category ? "bg-primary text-white" : "bg-sunken text-text hover:bg-line/70",
                      )}
                    >
                      {c.category}
                    </button>
                  ))}
                </div>
              )}

              <div className="max-h-[46vh] divide-y divide-line overflow-y-auto rounded-2xl border border-line bg-surface">
                {pickerItems.map((item) => {
                  const selected = edu[picking] === item;
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => pickValue(picking, item)}
                      className={cn(
                        "flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-[15px] hover:bg-sunken/60",
                        selected && "bg-primary-soft/60 font-semibold text-primary-dark",
                      )}
                    >
                      <span>{item}</span>
                      {selected && <Check className="size-4 shrink-0 text-primary" />}
                    </button>
                  );
                })}
                {q && !pickerItems.includes(query.trim()) && (
                  <button
                    type="button"
                    onClick={() => pickValue(picking, query.trim())}
                    className="flex min-h-[48px] w-full items-center justify-between gap-3 px-4 py-2.5 text-left text-[14px] font-semibold text-primary hover:bg-primary-soft/50"
                  >
                    <span>“{query.trim()}” olarak kullan</span>
                    <ChevronRight className="size-4 shrink-0" />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="grid gap-4">
              <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
                {(
                  [
                    ["university", "Üniversite", "Üniversite seçin"],
                    ["department", "Bölüm", "Bölüm seçin"],
                    ["grade", "Sınıf", "Sınıf seçin"],
                  ] as const
                ).map(([field, label, placeholder]) => (
                  <button
                    key={field}
                    type="button"
                    onClick={() => openPicker(field)}
                    className="flex min-h-[58px] w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-sunken/60"
                  >
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12px] font-semibold text-muted">{label}</span>
                      <span className={cn("mt-0.5 block truncate text-[15px]", edu[field] ? "font-semibold text-text" : "text-muted")}>
                        {edu[field] || placeholder}
                      </span>
                    </span>
                    <ChevronRight className="size-4 shrink-0 text-muted/70" />
                  </button>
                ))}
              </div>
              <Button type="button" size="lg" className="w-full" onClick={saveEdu}>
                Kaydet
              </Button>
            </div>
          )}
        </Sheet>
        <List>
          <Row icon={Bell} label="Bildirimler" value={notifySummary(notify, YOUTH_NOTIFY)} onClick={() => setNotifyOpen(true)} />
        </List>
        <NotifySheet open={notifyOpen} onOpenChange={setNotifyOpen} items={YOUTH_NOTIFY} />
        <List>
          <Link to="/" className="flex items-center gap-3 px-4 py-3.5 text-rose">
            <LogOut className="size-5" /> Çıkış yap
          </Link>
        </List>
      </div>
    </div>
  );
}

export function FamilyProfile() {
  const nbId = useApp((s) => s.neighborhoodId);
  const elder = ELDERS.find((e) => e.neighborhoodId === nbId && e.familyName) ?? ELDERS[0];
  const nb = NEIGHBORHOODS.find((n) => n.id === elder.neighborhoodId)!;
  const prefs = useApp((s) => s.prefs);
  const setPrefs = useApp((s) => s.setPrefs);
  const address = prefs.addresses[elder.id] ?? elder.address;
  const contact = prefs.emergency[elder.id] ?? { name: elder.familyName ?? "", phone: "0532 418 27 63" };
  const card = CARDS.find((c) => c.id === prefs.cardId) ?? CARDS[0];

  const [open, setOpen] = useState<null | "adres" | "acil" | "kart" | "bildirim">(null);
  const [draftAddr, setDraftAddr] = useState("");
  const [draftName, setDraftName] = useState("");
  const [draftPhone, setDraftPhone] = useState("");
  const close = (o: boolean) => !o && setOpen(null);

  const openAddr = () => {
    setDraftAddr(address);
    setOpen("adres");
  };
  const openContact = () => {
    setDraftName(contact.name);
    setDraftPhone(contact.phone);
    setOpen("acil");
  };
  const phoneOk = draftPhone.replace(/\D/g, "").length >= 10;

  return (
    <div className="min-h-dvh bg-bg pb-10">
      <AppBar title="Profil" />
      <Head name={`${elder.familyName} ${elder.name.split(" ")[1]}`} sub={`${elder.familyCity} · ${trGen(elder.short)} yakını`} tone="bg-primary-soft text-primary-dark" />
      <div className="mt-5 grid gap-5 px-4">
        <div>
          <p className="mb-2 text-[17px] font-semibold">Takip ettiğiniz</p>
          <List>
            <div className="flex items-center gap-3 px-4 py-3.5">
              <span className="grid size-11 place-items-center rounded-full bg-rose-soft font-semibold text-rose">{initials(elder.name)}</span>
              <div className="flex-1">
                <p className="font-semibold">{elder.name}</p>
                <p className="text-[13px] text-muted">
                  {elder.age} yaşında · {nb.name}, {nb.district}
                </p>
              </div>
            </div>
            <Row icon={MapPin} label="Adres" value={prefs.addresses[elder.id] ? "Güncellendi" : "Kayıtlı"} onClick={openAddr} />
            <Row icon={Phone} label="Acil durum kişisi" value={contact.name} onClick={openContact} />
          </List>
        </div>
        <List>
          <Row icon={CreditCard} label="Ödeme yöntemi" value={`•••• ${card.last4}`} onClick={() => setOpen("kart")} />
          <Row icon={Store} label="Destekçi esnaf" to="/esnaf" />
          <Row icon={Bell} label="Bildirimler" value={notifySummary(prefs.notify, FAMILY_NOTIFY)} onClick={() => setOpen("bildirim")} />
        </List>

        <Sheet open={open === "adres"} onOpenChange={close} title={`${elder.short} adresi`}>
          <div className="grid gap-3">
            <textarea value={draftAddr} onChange={(e) => setDraftAddr(e.target.value)} rows={3} className={cn(field, "resize-none")} aria-label="Açık adres" />
            <p className="text-[13px] text-muted">Açık adres yalnızca turu kabul eden gence görünür, teslimattan sonra telefonundan silinir.</p>
            <Button
              size="lg"
              disabled={draftAddr.trim().length < 10}
              onClick={() => {
                setPrefs((p) => ({ ...p, addresses: { ...p.addresses, [elder.id]: draftAddr.trim() } }));
                setOpen(null);
                toast.success("Adres güncellendi");
              }}
            >
              Kaydet
            </Button>
          </div>
        </Sheet>

        <Sheet open={open === "acil"} onOpenChange={close} title="Acil durum kişisi">
          <div className="grid gap-3">
            <label className="grid gap-1.5 text-[13px] font-semibold text-muted">
              Ad
              <input value={draftName} onChange={(e) => setDraftName(e.target.value)} className={cn(field, "font-normal text-text")} />
            </label>
            <label className="grid gap-1.5 text-[13px] font-semibold text-muted">
              Telefon
              <input value={draftPhone} onChange={(e) => setDraftPhone(e.target.value)} inputMode="tel" className={cn(field, "font-normal text-text")} />
            </label>
            {!phoneOk && <p className="text-[13px] text-rose">Telefon numarası en az 10 haneli olmalı.</p>}
            <div className="grid grid-cols-2 gap-2">
              <a href={`tel:${contact.phone.replace(/\s/g, "")}`} className="grid h-12 place-items-center rounded-full border border-line bg-surface text-[15px] font-semibold">
                <span className="flex items-center gap-2"><Phone className="size-4" /> Ara</span>
              </a>
              <Button
                size="lg"
                disabled={!draftName.trim() || !phoneOk}
                onClick={() => {
                  setPrefs((p) => ({ ...p, emergency: { ...p.emergency, [elder.id]: { name: draftName.trim(), phone: draftPhone.trim() } } }));
                  setOpen(null);
                  toast.success("Acil durum kişisi kaydedildi");
                }}
              >
                Kaydet
              </Button>
            </div>
          </div>
        </Sheet>

        <Sheet open={open === "kart"} onOpenChange={close} title="Ödeme yöntemi">
          <div className="grid gap-3">
            <div role="radiogroup" aria-label="Kart seçimi" className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {CARDS.map((c) => {
                const on = c.id === card.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => {
                      setPrefs((p) => ({ ...p, cardId: c.id }));
                      toast.success(`${c.brand} •••• ${c.last4} seçildi`);
                    }}
                    className={cn("flex min-h-[56px] w-full items-center gap-3 px-4 py-3 text-left", on && "bg-primary-soft/60")}
                  >
                    <CreditCard className="size-5 text-muted" />
                    <span className="flex-1 font-medium">
                      {c.brand} •••• {c.last4}
                    </span>
                    {on && <Check className="size-5 text-primary" />}
                  </button>
                );
              })}
            </div>
            <p className="text-[13px] text-muted">Her görev için bu karttan tek kullanımlık, limitli sanal kart üretilir. Genç nakit taşımaz.</p>
          </div>
        </Sheet>

        <NotifySheet open={open === "bildirim"} onOpenChange={close} items={FAMILY_NOTIFY} />
        <List>
          <Link to="/" className="flex items-center gap-3 px-4 py-3.5 text-rose">
            <LogOut className="size-5" /> Çıkış yap
          </Link>
        </List>
      </div>
    </div>
  );
}
