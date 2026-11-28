import { Link } from "react-router-dom";
import { Bell, BadgeCheck, ChevronRight, CreditCard, FileText, GraduationCap, HandHeart, LogOut, MapPin, Phone, ShieldCheck, Star, Store, Wallet } from "lucide-react";
import { AppBar } from "@/components/AppBar";
import { RadiusPicker } from "@/roles/youth/YouthApp";
import { List } from "@/components/ui/card";
import { ELDERS, NEIGHBORHOODS } from "@/data/seed";
import { useApp } from "@/store/useApp";
import { tl } from "@/lib/utils";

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

export function YouthProfile() {
  const nbId = useApp((s) => s.neighborhoodId);
  const me = useApp((s) => s.youths.find((y) => y.neighborhoodId === nbId))!;
  const wallet = useApp((s) => s.wallets[me.id]);
  const nb = NEIGHBORHOODS.find((n) => n.id === me.neighborhoodId)!;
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
          <Row icon={GraduationCap} label={me.school} />
        </List>
        <List>
          <Row icon={Wallet} label="Kazancım" value={tl(wallet?.cash ?? 0)} />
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
      <Head name={`${elder.familyName} ${elder.name.split(" ")[1]}`} sub={`${elder.familyCity} · ${elder.short}'ın yakını`} tone="bg-primary-soft text-primary-dark" />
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
            <Row icon={Star} label="Mahallemin Genci" value={youth ? youth.name.split(" ")[0] : "Seçilmedi"} />
          </List>
        </div>
        <List>
          <Row icon={FileText} label="Abonelik" value={plan} />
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
