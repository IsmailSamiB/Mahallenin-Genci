import { useEffect } from "react";
import { MapContainer, Polygon, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { MapZoomControls } from "@/components/MapZoomControls";
import { AREAS, areaRings } from "@/data/areas";
import { NEIGHBORHOODS } from "@/data/seed";
import type { LatLng } from "@/data/types";
import { cn } from "@/lib/utils";

// Dünyayı kaplayan dış halka: bölge dışı soluklaşsın diye
const WORLD: LatLng[] = [
  [85, -180],
  [85, 180],
  [-85, 180],
  [-85, -180],
];


function Fly({ id }: { id: string | null }) {
  const map = useMap();
  useEffect(() => {
    if (!id) return;
    const pts = areaRings(id).flat();
    if (!pts.length) return;
    // kısa ve yumuşak uçuş
    map.flyToBounds(L.latLngBounds(pts), { padding: [24, 24], duration: 0.8, easeLinearity: 0.35 });
  }, [id, map]);
  return null;
}

/** Pilot bölge haritası: bölgeye yakından başlar, hızlıca odaklanır, mahalle sınırlarını çizer */
export function NeighborhoodMap({ id, className }: { id: string | null; className?: string }) {
  const list = id ? AREAS[id] ?? [] : [];
  const rings = list.flatMap((m) => m.rings);
  const start = NEIGHBORHOODS.find((n) => n.id === id)?.center ?? ([41.03, 28.98] as LatLng);
  return (
    <div className={cn("map-paper overflow-hidden", className)}>
      <MapContainer
        center={start}
        zoom={12}
        minZoom={10}
        maxZoom={19}
        zoomControl={false}
        scrollWheelZoom
        touchZoom
        doubleClickZoom
        preferCanvas
        className="h-full w-full"
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          maxZoom={19}
          keepBuffer={4}
          updateWhenZooming={false}
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        />
        {rings.length > 0 && <Polygon positions={[WORLD, ...rings]} pathOptions={{ stroke: false, fillColor: "#f6f5f1", fillOpacity: 0.55 }} interactive={false} />}
        {list.map((m, i) => (
          <Polygon
            key={m.name}
            positions={m.rings}
            interactive={false}
            pathOptions={{ color: "#1f7a4d", weight: i === 0 ? 3.5 : 2, opacity: 0.95, fillColor: "#1f7a4d", fillOpacity: i === 0 ? 0.14 : 0.05 }}
          />
        ))}
        <Fly id={id} />
        <MapZoomControls />
      </MapContainer>
    </div>
  );
}
