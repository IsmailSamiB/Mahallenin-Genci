import { ELDERS, MERCHANTS } from "@/data/seed";
import type { LatLng, Task } from "@/data/types";
import { distKm } from "@/lib/utils";

/** Bir görevin yürüme noktası: önce dükkan (varsa ve henüz alınmadıysa), sonra yaşlının kapısı */
const stopOf = (t: Task): LatLng => {
  const shop = MERCHANTS.find((m) => m.id === t.pickupId);
  if (shop && (t.status === "open" || t.status === "accepted")) return shop.coords;
  return ELDERS.find((e) => e.id === t.elderId)!.coords;
};

/** Gencin konumundan başlayarak en yakın sıradaki işe giden rota (açgözlü en yakın komşu) */
export function orderTour(tasks: Task[], start: LatLng): Task[] {
  const left = [...tasks];
  const out: Task[] = [];
  let here = start;
  while (left.length) {
    let bi = 0;
    left.forEach((t, i) => {
      if (distKm(here, stopOf(t)) < distKm(here, stopOf(left[bi]))) bi = i;
    });
    const [next] = left.splice(bi, 1);
    out.push(next);
    here = ELDERS.find((e) => e.id === next.elderId)!.coords;
  }
  return out;
}
