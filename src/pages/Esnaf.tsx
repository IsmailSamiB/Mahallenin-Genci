import { Gift, Store } from "lucide-react";
import { AppBar } from "@/components/AppBar";
import { Map, type Pin } from "@/components/Map";
import { Badge, List } from "@/components/ui/card";
import { MERCHANTS, NEIGHBORHOODS } from "@/data/seed";
import { useApp } from "@/store/useApp";
import { cn } from "@/lib/utils";

/** Destekçi esnaf: gençlere ödül veren, karşılığında görünürlük kazanan mahalle esnafı */
export default function Esnaf() {
  const nb = useApp((s) => s.neighborhoodId);
  const setNb = useApp((s) => s.setNeighborhood);
  const n = NEIGHBORHOODS.find((x) => x.id === nb) ?? NEIGHBORHOODS[0];
  const shops = MERCHANTS.filter((m) => m.neighborhoodId === n.id);
  const pins: Pin[] = shops.map((m) => ({ pos: m.coords, kind: "shop" }));

  return (
    <div className="min-h-dvh bg-bg pb-10">
      <AppBar title="Destekçi esnaf" />
      <div className="px-4 pt-4">
        <div role="tablist" aria-label="Mahalle seçimi" className="grid grid-cols-3 gap-1 rounded-xl bg-sunken p-1">
          {NEIGHBORHOODS.map((x) => (
            <button
              key={x.id}
              role="tab"
              aria-selected={n.id === x.id}
              onClick={() => setNb(x.id)}
              className={cn(
                "h-11 truncate rounded-lg px-2 text-[14px] font-semibold transition-colors",
                n.id === x.id ? "bg-surface text-text shadow-card" : "text-muted hover:text-text",
              )}
            >
              {x.name.split(" ·")[0]}
            </button>
          ))}
        </div>
        <Map center={n.center} pins={pins} className="mt-4 h-44 overflow-hidden rounded-2xl border border-line" />
        <p className="mt-4 text-sm text-muted">
          {n.loc} {shops.filter((s) => s.supporter).length} esnaf, yaşlılara yardım eden gençlere ödül veriyor; karşılığında mahallede "Destekçi Esnaf" görünürlüğü kazanıyor.
        </p>
        <List className="mt-3">
          {shops.map((m) => (
            <div key={m.id} className="flex items-start gap-3 px-4 py-3.5">
              <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-green-soft text-green">
                <Store className="size-5" />
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <p className="truncate font-semibold">{m.name}</p>
                  {m.supporter && <Badge tone="green">Destekçi</Badge>}
                </div>
                <p className="text-[13px] text-muted">{m.kind}</p>
                {m.offer ? (
                  <p className="mt-1 flex items-center gap-1.5 text-[13px] font-medium text-accent-ink">
                    <Gift className="size-3.5 shrink-0" /> Gence: {m.offer}
                  </p>
                ) : (
                  m.supporter && <p className="mt-1 text-[13px] text-muted">Görünürlük ve teslim noktası ortağı</p>
                )}
              </div>
            </div>
          ))}
        </List>
      </div>
    </div>
  );
}
