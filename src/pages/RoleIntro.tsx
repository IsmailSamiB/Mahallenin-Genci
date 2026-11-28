import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Check, MapPin } from "lucide-react";
import { AppBar } from "@/components/AppBar";
import { NeighborhoodMap } from "@/components/NeighborhoodMap";
import { areaNames } from "@/data/areas";
import { Button } from "@/components/ui/button";
import { NEIGHBORHOODS } from "@/data/seed";
import { useApp } from "@/store/useApp";

const COPY = {
  genc: {
    title: "Mahalle genci",
    lead: "Ders arasında, yürüme mesafesinde komşularına yardım et.",
    points: [
      "Aynı mahalledeki 3-4 iş tek rotada birleşir, bir saatte birkaç işi bitirirsin.",
      "Her görevde nakit kazanç, mahalle esnafından kupon ve burs puanı.",
      "e-Devlet ile yerleşim yeri ve adli sicil doğrulaması, sonra hemen başla.",
      "Nakit taşımazsın; alışveriş tek kullanımlık sanal kartla ödenir.",
    ],
    ask: "Hangi mahallede yaşıyorsun?",
  },
  aile: {
    title: "Uzaktaki aile",
    lead: "Yanlarında olamadığın günlerde, mahallenin genci orada.",
    points: [
      "Annen ya da baban için tek dokunuşla ya da haftalık rutin olarak görev aç.",
      "Genci haritada canlı izle, kapıdaki teslimat fotoğrafını ve fişi gör.",
      "Harcama limitini sen belirle; memnun kaldığın genci sabitle.",
      "Dilersen mahallendeki bir büyüğümüze görev hediye et.",
    ],
    ask: "Yakınınız hangi mahallede yaşıyor?",
  },
} as const;

export default function RoleIntro() {
  const { role } = useParams<{ role: "genc" | "aile" }>();
  const copy = COPY[role === "aile" ? "aile" : "genc"];
  const nav = useNavigate();
  const setNb = useApp((s) => s.setNeighborhood);
  const [picked, setPicked] = useState<string | null>(null);
  const [step, setStep] = useState<"pick" | "map" | "info">("pick");
  const nb = NEIGHBORHOODS.find((n) => n.id === picked);

  // 2. adım: tam ekran harita, üstünde yazı yok, altta onay
  if (step === "map" && nb) {
    return (
      <div className="map-open fixed inset-0 z-[700] mx-auto max-w-[440px] bg-sunken">
        <NeighborhoodMap id={nb.id} className="absolute inset-0" />
        <div className="absolute inset-x-0 bottom-0 z-[800] grid gap-2 p-4 pb-[max(env(safe-area-inset-bottom),16px)]">
          <Button size="lg" className="w-full shadow-float" onClick={() => setStep("info")}>
            <Check className="size-5" /> {nb.name.split(" ·")[0]} bölgesi, onaylıyorum
          </Button>
          <Button size="lg" variant="soft" className="w-full bg-surface shadow-float" onClick={() => setStep("pick")}>
            Başka mahalle seç
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-dvh flex-col bg-bg pb-8">
      <AppBar title={copy.title} />
      {step === "pick" ? (
        // 1. adım: sadece soru ve mahalleler
        <main className="flex flex-1 flex-col px-5 pt-8">
          <h1 className="text-[26px] font-bold leading-tight">{copy.ask}</h1>
          <div className="mt-5 grid gap-2">
            {NEIGHBORHOODS.map((n) => (
              <button
                key={n.id}
                onClick={() => {
                  setPicked(n.id);
                  setStep("map");
                }}
                className="press flex min-h-[64px] items-center justify-between rounded-2xl border border-line bg-surface px-5 text-left"
              >
                <span className="text-[18px] font-semibold">{n.name.split(" ·")[0]}</span>
                <span className="text-[14px] text-muted">{n.district}</span>
              </button>
            ))}
          </div>
        </main>
      ) : (
        // 3. adım: açıklamalar
        <main className="rise flex flex-1 flex-col px-5 pt-6">
          <p className="flex items-center gap-2 text-[14px] font-semibold text-primary">
            <MapPin className="size-4" /> {nb!.campus} çevresi · {areaNames(nb!.id).length} mahalle
          </p>
          <h1 className="mt-2 text-[26px] font-bold leading-tight">{copy.lead}</h1>
          <ul className="mt-4 grid gap-2.5">
            {copy.points.map((p) => (
              <li key={p} className="flex gap-3 text-[15px] leading-snug">
                <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-primary-soft text-primary">
                  <Check className="size-3.5" strokeWidth={3} />
                </span>
                {p}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-[14px] text-muted">Bölgendeki mahalleler: {areaNames(nb!.id).join(", ")}.</p>
          <Button
            size="lg"
            className="mt-auto w-full"
            onClick={() => {
              setNb(picked!);
              nav(role === "aile" ? "/aile" : "/genc");
            }}
          >
            Başla
          </Button>
        </main>
      )}
    </div>
  );
}
