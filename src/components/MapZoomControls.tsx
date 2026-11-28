import { useEffect, useRef, useState } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";
import { Minus, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function MapZoomControls({ className }: { className?: string }) {
  const map = useMap();
  const ref = useRef<HTMLDivElement>(null);
  const [zoomState, setZoomState] = useState(() => ({
    zoom: map.getZoom(),
    min: map.getMinZoom(),
    max: map.getMaxZoom(),
  }));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    L.DomEvent.disableClickPropagation(el);
    L.DomEvent.disableScrollPropagation(el);
  }, []);

  useEffect(() => {
    const sync = () =>
      setZoomState({
        zoom: map.getZoom(),
        min: map.getMinZoom(),
        max: map.getMaxZoom(),
      });
    sync();
    map.on("zoomend zoomlevelschange", sync);
    return () => {
      map.off("zoomend zoomlevelschange", sync);
    };
  }, [map]);

  return (
    <div
      ref={ref}
      role="group"
      aria-label="Harita yakınlaştırma kontrolleri"
      className={cn(
        "absolute right-3 top-1/2 z-[800] flex -translate-y-1/2 flex-col divide-y divide-line rounded-xl border border-line bg-surface text-text shadow-float",
        className,
      )}
    >
      <button
        type="button"
        onClick={() => map.zoomIn()}
        disabled={zoomState.zoom >= zoomState.max}
        aria-label="Haritayı yakınlaştır"
        title="Yakınlaştır"
        className="press grid size-11 place-items-center rounded-t-[11px] transition-colors hover:bg-bg active:bg-sunken disabled:pointer-events-none disabled:opacity-40"
      >
        <Plus className="size-5" strokeWidth={2.25} />
      </button>
      <button
        type="button"
        onClick={() => map.zoomOut()}
        disabled={zoomState.zoom <= zoomState.min}
        aria-label="Haritayı uzaklaştır"
        title="Uzaklaştır"
        className="press grid size-11 place-items-center rounded-b-[11px] transition-colors hover:bg-bg active:bg-sunken disabled:pointer-events-none disabled:opacity-40"
      >
        <Minus className="size-5" strokeWidth={2.25} />
      </button>
    </div>
  );
}
