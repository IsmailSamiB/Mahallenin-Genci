import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CATEGORY, ELDERS, YOUTHS, YOUTH_SHARE, pickupFor, seedRoutines, seedTasks } from "@/data/seed";
import type { Category, FeedItem, Routine, Task, Youth } from "@/data/types";

const KEY = "mahallenin-genci-v2"; // v2: bölgeler ve görev yarıçapı

interface Wallet {
  cash: number;
  points: number;
  couponIds: string[];
}

interface State {
  neighborhoodId: string;
  tasks: Task[];
  routines: Routine[];
  youths: Youth[];
  pinned: Record<string, string>; // elderId -> youthId
  wallets: Record<string, Wallet>;
  pool: { balance: number; served: number; donors: number };
  feed: FeedItem[];
  subscription: "temel" | "aile" | "aile-plus";

  setNeighborhood: (id: string) => void;
  createTask: (elderId: string, category: Category, spoken?: string) => Task;
  acceptTour: (youthId: string, taskIds: string[]) => void;
  markPicked: (taskId: string) => void;
  deliver: (taskId: string, photo: string) => void;
  verifyYouth: (youthId: string, doc: "ikametgah" | "adliSicil") => void;
  setRadius: (youthId: string, km: number) => void;
  pinYouth: (elderId: string, youthId: string) => void;
  addRoutine: (r: Omit<Routine, "id">) => void;
  donate: (tasks: number) => void;
  setSubscription: (s: State["subscription"]) => void;
  cancelTask: (taskId: string) => void;
  requestCallback: (elderId: string) => void;
  redeemCoupon: (youthId: string, couponId: string) => void;
  reset: () => void;
}

const uid = () => Math.random().toString(36).slice(2, 9);
const code = () => String(1000 + Math.floor(Math.random() * 9000));

const TITLES: Record<Category, string> = {
  ilac: "Eczaneden reçeteli ilaç",
  pazar: "Pazardan alışveriş",
  poset: "Ağır poşet / kargo",
  dijital: "Telefon & e-Devlet yardımı",
  refakat: "Kısa refakat",
};
const DETAILS: Record<Category, string> = {
  ilac: "Reçete no: 4Y7K2Q (e-Nabız) · Tansiyon ilacı, 1 kutu",
  pazar: "Domates, salatalık, 1 kg elma, bir ekmek",
  poset: "Kargo noktasından 1 koli teslim alınacak",
  dijital: "WhatsApp görüntülü arama ve e-Devlet şifre yenileme",
  refakat: "Aile hekimine yürüyerek eşlik",
};

const initial = () => ({
  neighborhoodId: "moda",
  tasks: seedTasks(),
  routines: seedRoutines(),
  youths: YOUTHS.map((y) => ({ ...y, verified: { ...y.verified } })),
  pinned: {} as Record<string, string>,
  wallets: {
    "y-emre": { cash: 1240, points: 380, couponIds: ["c1"] },
    "y-can": { cash: 860, points: 210, couponIds: [] },
    "y-zeynep": { cash: 2110, points: 640, couponIds: ["c5"] },
  } as Record<string, Wallet>,
  pool: { balance: 128, served: 2140, donors: 312 },
  feed: [] as FeedItem[],
  subscription: "aile" as const,
});

export const useApp = create<State>()(
  persist(
    (set, get) => {
      const log = (text: string, taskId?: string) =>
        set((s) => ({ feed: [{ id: uid(), ts: Date.now(), text, taskId }, ...s.feed].slice(0, 40) }));

      return {
        ...initial(),

        setNeighborhood: (id) => set({ neighborhoodId: id }),

        createTask: (elderId, category, spoken) => {
          const elder = ELDERS.find((e) => e.id === elderId)!;
          const t: Task = {
            id: "t-" + uid(),
            elderId,
            neighborhoodId: elder.neighborhoodId,
            category,
            title: TITLES[category],
            detail: DETAILS[category],
            spoken,
            status: "open",
            funding: elder.askida ? "askida" : "aile",
            fee: CATEGORY[category].fee,
            pickupId: CATEGORY[category].needsPickup ? pickupFor(elder.neighborhoodId, category) : undefined,
            doorCode: code(),
            createdAt: Date.now(),
            updatedAt: Date.now(),
          };
          set((s) => ({ tasks: [t, ...s.tasks] }));
          log(`${elder.short} yeni talep açtı: ${t.title}`, t.id);
          return t;
        },

        acceptTour: (youthId, taskIds) => {
          const y = get().youths.find((x) => x.id === youthId);
          set((s) => ({
            tasks: s.tasks.map((t) =>
              taskIds.includes(t.id) && t.status === "open" ? { ...t, status: "accepted", youthId, updatedAt: Date.now() } : t,
            ),
          }));
          log(`${y?.name.split(" ")[0]} ${taskIds.length} işlik mahalle turunu kabul etti`);
        },

        markPicked: (taskId) => {
          set((s) => ({ tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status: "picked", updatedAt: Date.now() } : t)) }));
          const t = get().tasks.find((x) => x.id === taskId);
          if (t) log(`${TITLES[t.category]} teslim alındı, yolda`, taskId);
        },

        deliver: (taskId, photo) => {
          const t = get().tasks.find((x) => x.id === taskId);
          if (!t || !t.youthId) return;
          const earn = Math.round(t.fee * YOUTH_SHARE);
          const receipt = t.category === "ilac" ? 42.5 : t.category === "pazar" ? 186 : undefined;
          set((s) => {
            const w = s.wallets[t.youthId!] ?? { cash: 0, points: 0, couponIds: [] };
            const bonus = s.wallets[t.youthId!]?.couponIds.includes("c2") ? [] : ["c2"];
            return {
              tasks: s.tasks.map((x) =>
                x.id === taskId
                  ? { ...x, status: "delivered", photo, receiptTotal: receipt, piiCleared: true, detail: "— KVKK: teslimatta silindi —", updatedAt: Date.now() }
                  : x,
              ),
              wallets: { ...s.wallets, [t.youthId!]: { cash: w.cash + earn, points: w.points + 20, couponIds: [...w.couponIds, ...bonus] } },
              pool: t.funding === "askida" ? { ...s.pool, balance: Math.max(0, s.pool.balance - 1), served: s.pool.served + 1 } : s.pool,
              youths: s.youths.map((y) => (y.id === t.youthId ? { ...y, completed: y.completed + 1 } : y)),
            };
          });
          const elder = ELDERS.find((e) => e.id === t.elderId);
          log(`${elder?.short} için teslimat tamamlandı · adres & reçete bilgisi silindi`, taskId);
        },

        setRadius: (youthId, km) => set((s) => ({ youths: s.youths.map((y) => (y.id === youthId ? { ...y, radiusKm: km } : y)) })),

        verifyYouth: (youthId, doc) =>
          set((s) => ({ youths: s.youths.map((y) => (y.id === youthId ? { ...y, verified: { ...y.verified, [doc]: true } } : y)) })),

        pinYouth: (elderId, youthId) => {
          set((s) => ({ pinned: { ...s.pinned, [elderId]: youthId } }));
          log(`Aile, ${get().youths.find((y) => y.id === youthId)?.name.split(" ")[0]}'i "Mahallemin Genci" olarak sabitledi`);
        },

        addRoutine: (r) => set((s) => ({ routines: [...s.routines, { ...r, id: "r-" + uid() }] })),

        donate: (n) => {
          set((s) => ({ pool: { ...s.pool, balance: s.pool.balance + n, donors: s.pool.donors + 1 } }));
          log(`${n} görev hediye edildi`);
        },

        setSubscription: (subscription) => set({ subscription }),

        cancelTask: (taskId) => {
          const t = get().tasks.find((x) => x.id === taskId);
          if (!t || t.status === "picked" || t.status === "delivered") return;
          set((s) => ({ tasks: s.tasks.filter((x) => x.id !== taskId) }));
          log(`${elderById(t.elderId).short} talebini iptal etti: ${t.title}`);
        },

        requestCallback: (elderId) => {
          const e = elderById(elderId);
          log(`${e.short}, ${e.familyName ?? "ailesi"} kendisini arasın istiyor`);
        },

        redeemCoupon: (youthId, couponId) =>
          set((s) => {
            const w = s.wallets[youthId];
            if (!w) return s;
            return { wallets: { ...s.wallets, [youthId]: { ...w, couponIds: w.couponIds.filter((c) => c !== couponId) } } };
          }),

        reset: () => set(initial()),
      };
    },
    { name: KEY },
  ),
);

// Sekmeler / iframe'ler arası canlı senkron
if (typeof window !== "undefined") {
  window.addEventListener("storage", (e) => {
    if (e.key === KEY) useApp.persist.rehydrate();
  });
}

export const elderById = (id: string) => ELDERS.find((e) => e.id === id)!;
