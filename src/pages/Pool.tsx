import { useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import {
  Building2,
  CheckCircle2,
  ChevronRight,
  Gift,
  HandHeart,
  HeartHandshake,
  Mail,
  ShieldCheck,
  Store,
  Wallet,
} from "lucide-react";
import { ConfirmSheet } from "@/components/ui/confirm";
import { AppBar } from "@/components/AppBar";
import { Sheet } from "@/components/ui/dialog";
import { useApp } from "@/store/useApp";
import { MERCHANTS, NEIGHBORHOODS } from "@/data/seed";
import { Button } from "@/components/ui/button";
import { Card, Badge, List, SectionTitle } from "@/components/ui/card";
import { useCountUp } from "@/lib/utils";

const DONATION_OPTIONS = [
  {
    tasks: 1,
    label: "1 görev",
    price: "₺100",
    tag: "Bireysel",
    tone: "neutral" as const,
    variant: "outline" as const,
  },
  {
    tasks: 5,
    label: "5 görev",
    price: "₺450",
    tag: "%10 avantajlı",
    tone: "orange" as const,
    variant: "primary" as const,
  },
  {
    tasks: 20,
    label: "20 görev",
    price: "₺1.600",
    tag: "Kurumsal",
    tone: "sky" as const,
    variant: "tint" as const,
  },
];

const HOW_IT_WORKS = [
  {
    step: "1",
    title: "Hediye eden öder",
    description:
      "Bireysel veya kurumsal destekçiler havuza ön ödemeli görev bırakır.",
    Icon: HeartHandshake,
  },
  {
    step: "2",
    title: "Genç işi yapar ve havuzdan ücretini eksiksiz alır",
    description:
      "Doğrulanmış mahalle genci görevi tamamlar, emeğinin karşılığı havuzdan kesintisiz ödenir.",
    Icon: Wallet,
  },
  {
    step: "3",
    title: "Yaşlı ödeme yapmaz",
    description:
      "İhtiyaç sahibi yaşlı komşumuz kapıda hiçbir ücret ödemeden desteğini alır.",
    Icon: ShieldCheck,
  },
];

const CSR_PACKS = [
  { tasks: 50, title: "Mahalle Başlangıç · 50 görev", price: "₺4.000" },
  { tasks: 250, title: "İlçe Dayanışma · 250 görev", price: "₺18.500" },
];

export default function Pool() {
  const pool = useApp((s) => s.pool);
  const donate = useApp((s) => s.donate);
  const animBalance = useCountUp(pool.balance, 480, "pool-balance");
  const animServed = useCountUp(pool.served, 480, "pool-served");
  const animDonors = useCountUp(pool.donors, 480, "pool-donors");
  const neighborhoodId = useApp((s) => s.neighborhoodId);
  const [lastDonated, setLastDonated] = useState<number | null>(null);
  const [csrOpen, setCsrOpen] = useState(false);
  const [company, setCompany] = useState("Anadolu Sigorta KSS");
  const [csrTasks, setCsrTasks] = useState(50);

  const nb = NEIGHBORHOODS.find((n) => n.id === neighborhoodId) ?? NEIGHBORHOODS[0];
  const supporters = MERCHANTS.filter(
    (m) => m.neighborhoodId === neighborhoodId && m.supporter,
  );

  const [ask, setAsk] = useState<{ tasks: number; price: string } | null>(null);

  const handleDonate = (tasks: number) => {
    donate(tasks);
    setLastDonated(tasks);
    toast.success(`${tasks} görev hediye edildi. Teşekkürler!`);
  };

  return (
    <div className="min-h-dvh bg-bg pb-10 text-text">
      <AppBar title="Hediye Görev" />

      <div className="px-5 pt-5">
        <h1 className="font-serif text-[30px] font-semibold leading-tight tracking-tight text-text">
          Bir görev hediye edin, mahallenizdeki bir büyüğümüz alsın.
        </h1>
        <p className="mt-2 text-[15px] leading-relaxed text-muted">
          Hediye edilen görevin ücretini siz ya da şirketiniz ödersiniz. Büyüğümüz ödeme yapmaz, mahalle genci emeğinin karşılığını eksiksiz alır.
        </p>

        <main className="mt-6 grid gap-7">
          {/* Defter tipi havuz göstergeleri */}
          <dl className="divide-y divide-line rounded-2xl border border-line bg-surface px-4 text-[15px] shadow-card">
            <div className="flex items-baseline gap-2 py-3.5">
              <dt className="text-muted">Bekleyen hediye görev</dt>
              <span className="leader" aria-hidden />
              <dd className="text-lg font-bold text-primary">
                {animBalance.toLocaleString("tr-TR")} görev
              </dd>
            </div>
            <div className="flex items-baseline gap-2 py-3.5">
              <dt className="text-muted">Bugüne dek hediye edilen</dt>
              <span className="leader" aria-hidden />
              <dd className="text-lg font-bold text-text">
                {animServed.toLocaleString("tr-TR")}
              </dd>
            </div>
            <div className="flex items-baseline gap-2 py-3.5">
              <dt className="text-muted">Hediye eden</dt>
              <span className="leader" aria-hidden />
              <dd className="text-lg font-bold text-text">
                {animDonors.toLocaleString("tr-TR")} kişi ve kurum
              </dd>
            </div>
          </dl>

          {/* Bağış butonları */}
          <section aria-labelledby="donate-heading">
            <SectionTitle action={<span className="text-[13px] font-medium text-muted">Onaydan sonra havuza eklenir</span>}>
              <span id="donate-heading">Görev hediye edin</span>
            </SectionTitle>

            <div className="grid gap-2.5">
              {DONATION_OPTIONS.map((opt) => (
                <Button
                  key={opt.tasks}
                  type="button"
                  variant={opt.variant}
                  size="lg"
                  onClick={() => setAsk({ tasks: opt.tasks, price: opt.price })}
                  className="min-h-[54px] w-full justify-between px-4"
                >
                  <span className="flex items-center gap-2.5">
                    <HandHeart className="size-5" aria-hidden />
                    <span>{opt.label}</span>
                    <Badge
                      tone={opt.variant === "primary" ? "neutral" : opt.tone}
                      className={opt.variant === "primary" ? "bg-white text-primary-dark" : undefined}
                    >
                      {opt.tag}
                    </Badge>
                  </span>
                  <span className="text-lg font-bold">{opt.price}</span>
                </Button>
              ))}
            </div>

            {lastDonated !== null && (
              <p
                role="status"
                className="mt-3 flex items-center gap-2 rounded-xl border border-line bg-green-soft px-3.5 py-2.5 text-sm font-medium text-green"
              >
                <CheckCircle2 className="size-4 shrink-0" aria-hidden />
                <span>
                  Havuza <strong>{lastDonated.toLocaleString("tr-TR")} görev</strong> eklendi. Teşekkür ederiz.
                </span>
              </p>
            )}
          </section>

          {/* Nasıl çalışır? */}
          <section aria-labelledby="how-heading">
            <SectionTitle>
              <span id="how-heading">Nasıl çalışır?</span>
            </SectionTitle>

            <Card className="p-4">
              <ol>
                {HOW_IT_WORKS.map(({ step, title, description, Icon }) => (
                  <li
                    key={step}
                    className="flex items-start gap-3.5 border-b border-line py-3.5 first:pt-0 last:border-b-0 last:pb-0"
                  >
                    <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary-dark">
                      <Icon className="size-4" aria-hidden />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold leading-snug text-text">
                        {step}. {title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-muted">
                        {description}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </Card>
          </section>

          {/* Destekçi esnaf listesi */}
          <section aria-labelledby="esnaf-heading">
            <SectionTitle
              action={
                <Link to="/esnaf" className="inline-flex items-center gap-0.5 text-sm font-semibold text-primary hover:underline">
                  Haritada gör <ChevronRight className="size-4" />
                </Link>
              }
            >
              <span id="esnaf-heading">Destekçi esnaf · {nb.name.split(" ·")[0]}</span>
            </SectionTitle>

            <List>
              {supporters.map((m) => (
                <div key={m.id} className="flex items-start gap-3 px-4 py-3.5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-soft text-green">
                    <Store className="size-5" aria-hidden />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-semibold text-text">{m.name}</p>
                      <Badge tone="neutral">{m.kind}</Badge>
                    </div>
                    <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-accent-ink">
                      <Gift className="size-3.5 shrink-0" aria-hidden />
                      <span>{m.offer.trim() ? `Gence ödül: ${m.offer}` : "Görünürlük ortağı"}</span>
                    </p>
                  </div>
                </div>
              ))}
            </List>
          </section>

          {/* Kurumsal CSR kutusu */}
          <section aria-labelledby="csr-heading" className="rounded-2xl border border-line bg-accent-soft p-5">
            <div className="flex items-start gap-3">
              <span className="mt-0.5 inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-surface text-accent-ink">
                <Building2 className="size-5" aria-hidden />
              </span>
              <h2
                id="csr-heading"
                className="text-xl font-bold leading-snug text-text"
              >
                Şirketiniz için ön ödemeli görev paketleri
              </h2>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-accent-ink">
              Seçtiğiniz mahallelerde yaşlı komşularımıza markanız adına düzenli destek sağlayın, doğrulanmış etki raporu alın.
            </p>

            <Button
              type="button"
              variant="dark"
              size="lg"
              onClick={() => setCsrOpen(true)}
              className="mt-4 min-h-[48px] w-full"
            >
              <Mail className="size-4" aria-hidden />
              <span>İletişime geç</span>
            </Button>
          </section>
        </main>
      </div>

      <Sheet open={csrOpen} onOpenChange={setCsrOpen} title="Kurumsal destek paketi">
        <div className="grid gap-4">
          <label className="grid gap-1.5 text-sm font-semibold">
            Kurum adı
            <input
              value={company}
              onChange={(e) => setCompany(e.target.value)}
              className="h-12 rounded-xl bg-sunken px-4 font-normal outline-none focus:ring-2 focus:ring-primary"
            />
          </label>
          <div className="grid gap-2">
            <p className="text-sm font-semibold">Paket büyüklüğü</p>
            {CSR_PACKS.map((p) => (
              <button
                key={p.tasks}
                type="button"
                onClick={() => setCsrTasks(p.tasks)}
                className={`flex min-h-[52px] items-center justify-between rounded-xl border px-4 py-3 text-left font-semibold ${
                  csrTasks === p.tasks ? "border-primary bg-primary-soft text-primary-dark" : "border-line bg-surface"
                }`}
              >
                <span>{p.title}</span>
                <span>{p.price}</span>
              </button>
            ))}
          </div>
          <Button
            size="lg"
            onClick={() => {
              donate(csrTasks);
              setLastDonated(csrTasks);
              setCsrOpen(false);
              toast.success(`${company} adına ${csrTasks} görev havuza tanımlandı`);
            }}
          >
            Demo paketini havuza tanımla
          </Button>
        </div>
      </Sheet>
      <ConfirmSheet
        open={!!ask}
        title="Hediyeyi onaylayın"
        confirmLabel={`${ask?.price ?? ""} öde ve hediye et`}
        onConfirm={() => ask && handleDonate(ask.tasks)}
        onClose={() => setAsk(null)}
      >
        <strong className="text-text">{ask?.tasks} görev</strong> ({ask?.price}) hediye edilecek. Mahallenizdeki bir büyüğümüz bu görevi hediye olarak alır.
      </ConfirmSheet>
    </div>
  );
}
