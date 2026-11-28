import { useEffect } from "react";
import { Circle, MapContainer, Marker, Polygon, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { MapZoomControls } from "@/components/MapZoomControls";
import type { LatLng } from "@/data/types";

export type Pin = { pos: LatLng; kind: "elder" | "youth" | "shop" | "done"; label?: string; popup?: string };

const COLORS = { elder: "#b5402c", youth: "#b84a18", shop: "#1f7a4d", done: "#595750" };

const SHOP = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1.5-5h15L21 9M4 9v11h16V9M9 20v-6h6v6"/></svg>`;

function icon(p: Pin) {
  const size = p.kind === "youth" ? 34 : 28;
  const bg = COLORS[p.kind];
  const fg = "#fff";
  const cls = p.kind === "youth" ? "pin pin-youth" : "pin";
  return L.divIcon({
    className: "",
    iconSize: [size, size],
    iconAnchor: [size / 2, size / 2],
    html: `<div class="${cls}" style="width:${size}px;height:${size}px;background:${bg};color:${fg}">${p.kind === "shop" ? SHOP : p.label ?? ""}</div>`,
  });
}

function Fit({ pins, center, route, circle }: { pins: Pin[]; center: LatLng; route?: LatLng[]; circle?: { center: LatLng; km: number } }) {
  const map = useMap();
  const staticPins = pins.filter((p) => p.kind !== "youth").map((p) => p.pos);
  const key = JSON.stringify([center, staticPins, pins.length, route, circle]);
  useEffect(() => {
    if (circle) {
      map.flyToBounds(L.latLng(circle.center).toBounds(circle.km * 2000), { padding: [16, 16], duration: 0.8 });
      return;
    }
    const pts = [...pins.map((p) => p.pos), ...(route ?? [])];
    if (pts.length > 1) map.fitBounds(L.latLngBounds(pts), { padding: [36, 36], maxZoom: 17 });
    else if (pts.length === 1) map.setView(pts[0], 16);
    else map.setView(center, 15);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return null;
}

export function Map({
  pins,
  route,
  className,
  center,
  circle,
  outlines,
}: {
  pins: Pin[];
  route?: LatLng[];
  className?: string;
  center: LatLng;
  circle?: { center: LatLng; km: number };
  outlines?: LatLng[][];
}) {
  return (
    <div className={`${className ?? ""} map-paper`}>
      <MapContainer
        center={center}
        zoom={16}
        minZoom={10}
        maxZoom={19}
        zoomControl={false}
        scrollWheelZoom
        touchZoom
        doubleClickZoom
        attributionControl
        className="h-full w-full rounded-[inherit]"
      >
        <TileLayer url="https://tile.openstreetmap.org/{z}/{x}/{y}.png" maxZoom={19} attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' />
        {outlines?.map((r, i) => (
          <Polygon key={`o${i}`} positions={r} interactive={false} pathOptions={{ color: "#1f7a4d", weight: 1.5, opacity: 0.55, dashArray: "4 4", fillColor: "#1f7a4d", fillOpacity: 0.03 }} />
        ))}
        {circle && (
          <Circle center={circle.center} radius={circle.km * 1000} interactive={false} pathOptions={{ color: "#b84a18", weight: 2, fillColor: "#b84a18", fillOpacity: 0.06 }} />
        )}
        {route && route.length > 1 && (
          <Polyline positions={route} pathOptions={{ color: "#1f7a4d", weight: 4, opacity: 0.85, dashArray: "1 9", lineCap: "round", className: "map-route-flow" }} />
        )}
        {pins.map((p, i) => (
          <Marker key={i} position={p.pos} icon={icon(p)}>
            {p.popup && (
              <Popup closeButton={false} offset={[0, -10]}>
                {p.popup}
              </Popup>
            )}
          </Marker>
        ))}
        <Fit pins={pins} center={center} route={route} circle={circle} />
        <MapZoomControls />
      </MapContainer>
    </div>
  );
}
