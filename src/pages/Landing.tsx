import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Footprints, HandHeart, HeartHandshake, MonitorPlay, RotateCcw, Store, UserRound } from "lucide-react";
import { HeroScene } from "@/components/HeroScene";
import { SectionTitle } from "@/components/ui/card";
import { MERCHANTS } from "@/data/seed";
import { useApp } from "@/store/useApp";
import { cn } from "@/lib/utils";
import { usesWhisper } from "@/lib/voice";
import { preloadWhisper } from "@/lib/stt";

const ROLES = [
  { to: "/yasli", title: "Yaşlı birey", sub: "Sesle ya da tek dokunuşla iste", icon: UserRound, tone: "bg-[#fbe3de] text-[#93301f]" },
  { to: "/basla/aile", title: "Uzaktaki aile", sub: "Takip et, rutin kur, limit belirle", icon: HeartHandshake, tone: "bg-[#fbeccb] text-[#744a05]" },
  { to: "/basla/genc", title: "Mahalle genci", sub: "Yürüme mesafesinde tur al, kazan", icon: Footprints, tone: "bg-[#ddf0e4] text-[#145a36]" },
];

export default function Landing() {
  // Yaşlı ekranı açılmadan ses modeli (Brave/APK için) arka planda insin
  useEffect(() => {
    if (!usesWhisper()) return;
    const id = setTimeout(preloadWhisper, 1500);
    return () => clearTimeout(id);
  }, []);

  const pool = useApp((s) => s.pool);
  const reset = useApp((s) => s.reset);
  // Ana sayfada tüm pilot bölgelerin toplamı; mahalle kırılımı Destekçi esnaf sayfasında
  const supporterCount = MERCHANTS.filter((m) => m.supporter).length;

  return (
    <div className="min-h-dvh bg-sunken">
      <div className="mx-auto flex min-h-dvh max-w-[440px] flex-col border-x border-line bg-bg px-5 pb-8 pt-3">
        <HeroScene className="-mx-2 w-[calc(100%+1rem)]" />

        <h1 className="mt-4 font-serif text-[34px] font-semibold leading-[1.12] tracking-tight text-text">
          Mahallenin genci,
          <br />
          <span className="text-primary">kapınızda.</span>
        </h1>

        <div className="mt-6">
          <p className="mb-2 text-[15px] font-medium text-muted">Kim olarak devam edeceksiniz?</p>
          <div className="grid gap-2">
            {ROLES.map((r) => (
              <Link
                key={r.to}
                to={r.to}
                className={cn("press relative flex min-h-[76px] items-center justify-center rounded-2xl px-16 py-4 transition-[filter] hover:brightness-[.97] active:brightness-95", r.tone)}
              >
                <span className="absolute left-4 top-1/2 grid size-10 -translate-y-1/2 place-items-center rounded-full bg-white/75">
                  <r.icon className="size-[22px]" strokeWidth={2.2} />
                </span>
                <span className="text-center text-[20px] font-bold tracking-tight">{r.title}</span>
              </Link>
            ))}
          </div>
        </div>

        <div className="mt-6">
          <SectionTitle>Mahalle dayanışması</SectionTitle>
          <div className="grid grid-cols-2 gap-2.5">
            <Link
              to="/havuz"
              className="press flex min-h-[76px] flex-col justify-between rounded-2xl border border-line bg-[#fbf9f4] p-3.5 text-text"
            >
              <div className="flex items-center justify-between">
                <HandHeart className="size-5 text-accent-ink" />
                <ChevronRight className="size-4" />
              </div>
              <div>
                <p className="text-[15px] font-bold leading-tight">Hediye Görev</p>
                <p className="mt-0.5 text-[13px] text-muted">{pool.balance.toLocaleString("tr-TR")} görev hazır</p>
              </div>
            </Link>

            <Link
              to="/esnaf"
              className="press flex min-h-[76px] flex-col justify-between rounded-2xl border border-line bg-[#fbf9f4] p-3.5 text-text"
            >
              <div className="flex items-center justify-between">
                <Store className="size-5 text-primary" />
                <ChevronRight className="size-4" />
              </div>
              <div>
                <p className="text-[15px] font-bold leading-tight">Destekçi Esnaf</p>
                <p className="mt-0.5 text-[13px] text-muted">{supporterCount} esnaf, 3 pilot bölgede</p>
              </div>
            </Link>
          </div>
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 pt-7 text-sm">
          <Link to="/demo" className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-primary hover:underline">
            <MonitorPlay className="size-4" /> Canlı demo · 3 ekran
          </Link>
          <button onClick={() => window.confirm("Tüm demo verileri sıfırlansın mı? Açılan talepler ve teslimatlar silinir.") && reset()} className="inline-flex min-h-[44px] items-center gap-1.5 text-muted hover:text-text">
            <RotateCcw className="size-4" /> Sıfırla
          </button>
        </div>

        <p className="mt-2 text-xs leading-relaxed text-muted">
          Demo verileri temsilidir. Sesli yanıtlar: Ahenk TTS (ozgurguler/ahenk-tts-tr, CC BY 4.0). Harita © OpenStreetMap katkıcıları.
        </p>
      </div>
    </div>
  );
}
