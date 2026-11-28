import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, HandHeart, RotateCcw, Store } from "lucide-react";
import { NEIGHBORHOODS } from "@/data/seed";
import { useApp } from "@/store/useApp";
import { cn } from "@/lib/utils";

const FRAMES = [
  { hash: "#/yasli", label: "1. Yaşlı birey · sesle iste" },
  { hash: "#/genc?demo=1", label: "2. Mahalle genci · turu al ve teslim et" },
  { hash: "#/aile", label: "3. Uzaktaki aile · canlı harita ve fiş" },
];

/** Jüri için: üç rol aynı anda, canlı senkron (aynı localStorage) */
export default function Demo() {
  const reset = useApp((s) => s.reset);
  const verifyYouth = useApp((s) => s.verifyYouth);
  const emre = useApp((s) => s.youths.find((y) => y.id === "y-emre"));
  const nb = useApp((s) => s.neighborhoodId);
  const setNb = useApp((s) => s.setNeighborhood);
  const pool = useApp((s) => s.pool);
  const [seq, setSeq] = useState(0);
  const base = window.location.href.split("#")[0];

  useEffect(() => {
    if (emre && (!emre.verified.ikametgah || !emre.verified.adliSicil)) {
      verifyYouth("y-emre", "ikametgah");
      verifyYouth("y-emre", "adliSicil");
    }
  }, [emre, verifyYouth]);

  const handleReset = () => {
    if (!window.confirm("Tüm demo verileri sıfırlansın mı?")) return;
    reset(true);
    setSeq((n) => n + 1);
  };

  return (
    <div className="min-h-dvh bg-sunken px-4 py-4 xl:px-6">
      <header className="mx-auto flex max-w-[1280px] flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-wrap items-center gap-3">
          <Link to="/" className="inline-flex min-h-[40px] items-center gap-2 font-semibold hover:text-primary">
            <ArrowLeft className="size-4" /> Mahallenin Genci · Canlı Senkron Sahne
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {NEIGHBORHOODS.map((n) => (
            <button
              key={n.id}
              onClick={() => setNb(n.id)}
              className={cn(
                "min-h-[38px] rounded-lg px-3 py-1.5 text-sm font-semibold transition-colors",
                nb === n.id ? "bg-primary text-white" : "border border-line bg-surface text-text hover:bg-bg",
              )}
            >
              {n.district} · {n.name.split(" ·")[0]}
            </button>
          ))}

          <Link
            to="/havuz"
            className="ml-1 inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-accent-soft px-3 py-1.5 text-sm font-semibold text-accent-ink"
          >
            <HandHeart className="size-4" /> Hediye ({pool.balance})
          </Link>
          <Link
            to="/esnaf"
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-green-soft px-3 py-1.5 text-sm font-semibold text-green"
          >
            <Store className="size-4" /> Esnaf
          </Link>

          <button
            onClick={handleReset}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg border border-line bg-surface px-3 py-1.5 text-sm font-semibold hover:bg-bg"
          >
            <RotateCcw className="size-4" /> Demoyu sıfırla
          </button>
        </div>
      </header>

      <div className="mx-auto mt-3 grid max-w-[1280px] grid-cols-1 justify-items-center gap-4 lg:grid-cols-3 xl:gap-5">
        {FRAMES.map((f) => (
          <figure key={f.hash} className="flex w-full max-w-[380px] flex-col items-center gap-2">
            <div className="h-[calc(100dvh-112px)] min-h-[600px] max-h-[780px] w-full overflow-hidden rounded-[40px] border-[8px] border-text bg-text shadow-float">
              <iframe
                key={`${nb}-${seq}`}
                title={f.label}
                src={base + f.hash}
                className="h-full w-full rounded-[32px] bg-bg"
                allow="microphone; camera"
              />
            </div>
            <figcaption className="text-xs font-semibold text-muted">{f.label}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  );
}
