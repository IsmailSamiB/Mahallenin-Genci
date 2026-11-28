import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import { ArrowLeft, Bell, BadgeCheck, Check, ChevronRight, CreditCard, FileText, GraduationCap, HandHeart, LogOut, MapPin, Pencil, Phone, Search, ShieldCheck, Star, Store, Wallet } from "lucide-react";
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
import { useApp } from "@/store/useApp";
import { cn, tl, trGen } from "@/lib/utils";

const initials = (n: string) => n.split(" ").map((p) => p[0]).join("");

function Row({ icon: Icon, label, value, to }: { icon: typeof Bell; label: string; value?: string; to?: string }) {
  const inner = (
    <>
      <Icon className="size-5 text-muted" />
      <span className="flex-1">{label}</span>
      {value && <span className="text-sm text-muted">{value}</span>}
      {to && <ChevronRight className="size-4 text-muted/60" />}
    </>
  );
  return to ? (
    <Link to={to} className="flex items-center gap-3 px-4 py-3.5 hover:bg-sunken/60">
      {inner}
    </Link>
  ) : (
    <div className="flex items-center gap-3 px-4 py-3.5">{inner}</div>
  );
}

function Head({ name, sub, tone }: { name: string; sub: string; tone: string }) {
  return (
    <div className="flex flex-col items-center px-4 pb-2 pt-6 text-center">
      <span className={`grid size-24 place-items-center rounded-full text-3xl font-semibold ${tone}`}>{initials(name)}</span>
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
      <Head name={me.name} sub={`${me.age} yaşında · ${nb.name}, ${nb.district}`} tone="bg-accent-soft text-accent-ink" />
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
        <div>
          <p className="mb-2 text-[17px] font-semibold">Görev yarıçapı</p>
          <RadiusPicker me={me} />
          <p className="mt-2 text-[13px] text-muted">Bu mesafedeki işler sana önerilir.</p>
        </div>
        <List>
          <div className="flex items-center gap-3 px-4 py-3.5">
            <BadgeCheck className="size-5 text-primary" />
            <span className="flex-1">Yerleşim yeri belgesi</span>
            <span className="text-sm font-semibold text-primary">Doğrulandı</span>
          </div>
          <div className="flex items-center gap-3 px-4 py-3.5">
            <ShieldCheck className="size-5 text-primary" />
            <span className="flex-1">Adli sicil kaydı</span>
            <span className="text-sm font-semibold text-primary">Temiz</span>
          </div>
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
          <Row icon={Wallet} label="Kazancım" value={tl(wallet?.cash ?? 0)} to="/genc?tab=cuzdan" />
          <Row icon={Store} label="Destekçi esnaf" to="/esnaf" />
          <Row icon={Bell} label="Bildirimler" value="Açık" />
        </List>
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
  const sub = useApp((s) => s.subscription);
  const pinned = useApp((s) => s.pinned[elder.id]);
  const youth = useApp((s) => s.youths.find((y) => y.id === pinned));
  const nb = NEIGHBORHOODS.find((n) => n.id === elder.neighborhoodId)!;
  const plan = { temel: "Temel", aile: "Aile Bakım", "aile-plus": "Aile+" }[sub];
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
            <Row icon={MapPin} label="Adres" value="Kayıtlı" />
            <Row icon={Phone} label="Acil durum kişisi" value={elder.familyName} />
            <Row icon={Star} label="Mahallemin Genci" value={youth ? youth.name.split(" ")[0] : "Seçilmedi"} to="/aile?focus=genc" />
          </List>
        </div>
        <List>
          <Row icon={FileText} label="Abonelik" value={plan} to="/aile?tab=hesap" />
          <Row icon={CreditCard} label="Ödeme yöntemi" value="•••• 4821" />
          <Row icon={HandHeart} label="Hediye Görev" to="/havuz" />
          <Row icon={Store} label="Destekçi esnaf" to="/esnaf" />
          <Row icon={Bell} label="Bildirimler" value="Teslimat, fiş" />
        </List>
        <List>
          <Link to="/" className="flex items-center gap-3 px-4 py-3.5 text-rose">
            <LogOut className="size-5" /> Çıkış yap
          </Link>
        </List>
      </div>
    </div>
  );
}
