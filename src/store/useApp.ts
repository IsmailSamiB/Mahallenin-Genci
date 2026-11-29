import { create } from "zustand";
import { persist } from "zustand/middleware";
import { CATEGORY, ELDERS, MERCHANTS, YOUTHS, youthPay, pickupFor, seedRoutines, seedTasks } from "@/data/seed";
import type { Category, FeedItem, Routine, Task, Youth } from "@/data/types";
import { trAcc, trGen } from "@/lib/utils";
import { canTake } from "@/lib/trust";

const KEY = "mahallenin-genci-v5"; // v5: tur payı ve yeni fiyatlar

interface Wallet {
  cash: number;
  couponIds: string[];
}

export interface Prefs {
  addresses: Record<string, string>; // elderId -> düzenlenmiş adres
  emergency: Record<string, { name: string; phone: string }>; // elderId -> acil durum kişisi
  cardId: string;
  notify: Record<string, boolean>;
}

export const CARDS = [
  { id: "visa-4821", brand: "Visa", last4: "4821" },
  { id: "troy-1907", brand: "Troy", last4: "1907" },
];

interface State {
  neighborhoodId: string;
  tasks: Task[];
  routines: Routine[];
  youths: Youth[];
  pinned: Record<string, string>; // elderId -> youthId
  wallets: Record<string, Wallet>;
  pool: { balance: number; served: number; donors: number };
  feed: FeedItem[];
  subscription: "gorev" | "komsu" | "aile" | "goz"; // gorev: paketsiz, görev başı ödeme
  prefs: Prefs;

  setNeighborhood: (id: string) => void;
  createTask: (elderId: string, category: Category, opts?: { spoken?: string; detail?: string; byFamily?: boolean; title?: string; pickupKinds?: string[] }) => Task;
  acceptTour: (youthId: string, taskIds: string[]) => void;
  abandonTour: (youthId: string) => void;
  markPicked: (taskId: string) => void;
  deliver: (taskId: string, photo: string) => void;
  verifyYouth: (youthId: string, doc: keyof Youth["verified"]) => void;
  setYouthPhoto: (youthId: string, photo: string) => void;
  confirmFace: (taskId: string) => void;
  reportImpostor: (taskId: string) => void;
  setYouthSchool: (youthId: string, school: string) => void;
  setRadius: (youthId: string, km: number) => void;
  pinYouth: (elderId: string, youthId: string) => void;
  unpinYouth: (elderId: string) => void;
  addRoutine: (r: Omit<Routine, "id">) => void;
  removeRoutine: (routineId: string) => void;
  donate: (tasks: number) => void;
  setSubscription: (s: State["subscription"]) => void;
  cancelTask: (taskId: string) => void;
  requestCallback: (elderId: string) => void;
  redeemCoupon: (youthId: string, couponId: string) => void;
  setPrefs: (fn: (p: Prefs) => Prefs) => void;
  reset: (verifiedDemo?: boolean) => void;
}

const uid = () => Math.random().toString(36).slice(2, 9);
const code = () => String(1000 + Math.floor(Math.random() * 9000));

const TITLES: Record<Category, string> = {
  ilac: "Eczaneden reçeteli ilaç",
  pazar: "Pazardan alışveriş",
  poset: "Ağır poşet / kargo",
  dijital: "Telefon ve e-Devlet yardımı",
  refakat: "Kısa refakat",
};
const DETAILS: Record<Category, string> = {
  ilac: "Reçete no: 4Y7K2Q (e-Nabız) · Tansiyon ilacı, 1 kutu",
  pazar: "Domates, salatalık, 1 kg elma, bir ekmek",
  poset: "Kargo noktasından 1 koli teslim alınacak",
  dijital: "WhatsApp görüntülü arama ve e-Devlet şifre yenileme",
  refakat: "Aile hekimine yürüyerek eşlik",
};

const initial = (verifiedDemo = false) => ({
  neighborhoodId: "moda",
  tasks: seedTasks(),
  routines: seedRoutines(),
  youths: YOUTHS.map((y) => ({
    ...y,
    verified: verifiedDemo ? { kimlik: true, selfie: true, ikametgah: true, adliSicil: true } : { ...y.verified },
  })),
  pinned: {} as Record<string, string>,
  wallets: {
    "y-emre": { cash: 1240, couponIds: ["c1"] },
    "y-can": { cash: 860, couponIds: [] },
    "y-zeynep": { cash: 2110, couponIds: ["c5"] },
  } as Record<string, Wallet>,
  pool: { balance: 128, served: 2140, donors: 312 },
  feed: [] as FeedItem[],
  subscription: "aile" as const,
  prefs: { addresses: {}, emergency: {}, cardId: "visa-4821", notify: {} } as Prefs,
});

export const useApp = create<State>()(
  persist(
    (set, get) => {
      const log = (text: string, taskId?: string, neighborhoodId?: string) =>
        set((s) => ({
          feed: [{ id: uid(), ts: Date.now(), text, taskId, neighborhoodId: neighborhoodId ?? s.neighborhoodId }, ...s.feed].slice(0, 40),
        }));

      return {
        ...initial(),

        setNeighborhood: (id) => set({ neighborhoodId: id }),

        createTask: (elderId, category, opts) => {
          const elder = ELDERS.find((e) => e.id === elderId)!;
          const t: Task = {
            id: "t-" + uid(),
            elderId,
            neighborhoodId: elder.neighborhoodId,
            category,
            title: opts?.title || TITLES[category],
            detail: opts?.detail?.trim() || DETAILS[category],
            spoken: opts?.spoken,
            status: "open",
            funding: elder.askida ? "askida" : "aile",
            fee: CATEGORY[category].fee,
            pickupId: CATEGORY[category].needsPickup
              ? (opts?.pickupKinds &&
                  opts.pickupKinds.map((k) => MERCHANTS.find((m) => m.neighborhoodId === elder.neighborhoodId && m.kind === k)).find(Boolean)?.id) ||
                pickupFor(elder.neighborhoodId, category)
              : undefined,
            doorCode: code(),
            createdAt: Date.now(),
            updatedAt: Date.now(),
          };
          set((s) => ({ tasks: [t, ...s.tasks] }));
          if (opts?.byFamily) {
            log(`${elder.familyName ?? "Aile"}, ${elder.short} için talep açtı`, t.id, elder.neighborhoodId);
          } else {
            log(`${elder.short} yeni talep açtı: ${t.title}`, t.id, elder.neighborhoodId);
          }
          return t;
        },

        acceptTour: (youthId, taskIds) => {
          const y = get().youths.find((x) => x.id === youthId);
          if (!y || y.banned) return;
          set((s) => ({
            tasks: s.tasks.map((t) =>
              taskIds.includes(t.id) && t.status === "open" && canTake(y, t.category)
                ? { ...t, status: "accepted", youthId, pay: youthPay(t.fee, taskIds.indexOf(t.id)), updatedAt: Date.now() }
                : t,
            ),
          }));
          log(`${y?.name.split(" ")[0]} ${taskIds.length} işlik mahalle turunu kabul etti`, undefined, y?.neighborhoodId);
        },

        abandonTour: (youthId) => {
          const y = get().youths.find((x) => x.id === youthId);
          set((s) => ({
            tasks: s.tasks.map((t) =>
              t.youthId === youthId && (t.status === "accepted" || t.status === "picked")
                ? { ...t, status: "open", youthId: undefined, updatedAt: Date.now() }
                : t,
            ),
          }));
          log(`${y?.name.split(" ")[0]} turdan vazgeçti, görevler tekrar açıldı`, undefined, y?.neighborhoodId);
        },

        markPicked: (taskId) => {
          set((s) => ({ tasks: s.tasks.map((t) => (t.id === taskId ? { ...t, status: "picked", updatedAt: Date.now() } : t)) }));
          const t = get().tasks.find((x) => x.id === taskId);
          if (t) log(`${TITLES[t.category]} teslim alındı, yolda`, taskId, t.neighborhoodId);
        },

        deliver: (taskId, photo) => {
          const t = get().tasks.find((x) => x.id === taskId);
          if (!t || !t.youthId) return;
          const earn = t.pay ?? youthPay(t.fee);
          const receipt = t.category === "ilac" ? 42.5 : t.category === "pazar" ? 186 : undefined;
          set((s) => {
            const w = s.wallets[t.youthId!] ?? { cash: 0, couponIds: [] };
            const bonus = s.wallets[t.youthId!]?.couponIds.includes("c2") ? [] : ["c2"];
            return {
              tasks: s.tasks.map((x) =>
                x.id === taskId
                  ? { ...x, status: "delivered", photo, receiptTotal: receipt, piiCleared: true, detail: "— KVKK: teslimatta silindi —", updatedAt: Date.now() }
                  : x,
              ),
              wallets: { ...s.wallets, [t.youthId!]: { cash: w.cash + earn, couponIds: [...w.couponIds, ...bonus] } },
              pool: t.funding === "askida" ? { ...s.pool, balance: Math.max(0, s.pool.balance - 1), served: s.pool.served + 1 } : s.pool,
              youths: s.youths.map((y) => (y.id === t.youthId ? { ...y, completed: y.completed + 1 } : y)),
            };
          });
          const elder = ELDERS.find((e) => e.id === t.elderId);
          log(`${elder?.short} için teslimat tamamlandı · adres ve reçete bilgisi silindi`, taskId, t.neighborhoodId);
        },

        setRadius: (youthId, km) => set((s) => ({ youths: s.youths.map((y) => (y.id === youthId ? { ...y, radiusKm: km } : y)) })),

        verifyYouth: (youthId, doc) =>
          set((s) => ({ youths: s.youths.map((y) => (y.id === youthId ? { ...y, verified: { ...y.verified, [doc]: true } } : y)) })),

        setYouthPhoto: (youthId, photo) => set((s) => ({ youths: s.youths.map((y) => (y.id === youthId ? { ...y, photo } : y)) })),

        confirmFace: (taskId) => {
          const t = get().tasks.find((x) => x.id === taskId);
          if (!t || t.faceOk) return;
          set((s) => ({ tasks: s.tasks.map((x) => (x.id === taskId ? { ...x, faceOk: true } : x)) }));
          log(`${elderById(t.elderId).short} kapıdaki genci tanıdı · yüz eşleşti`, taskId, t.neighborhoodId);
        },

        // Yaşlı "kapıya başkası geldi" derse: hesap anında kapanır, görev başka gence açılır, sabitleme kalkar
        reportImpostor: (taskId) => {
          const t = get().tasks.find((x) => x.id === taskId);
          if (!t || !t.youthId) return;
          const youthId = t.youthId;
          const y = get().youths.find((x) => x.id === youthId);
          set((s) => {
            const pinned = Object.fromEntries(Object.entries(s.pinned).filter(([, v]) => v !== youthId));
            return {
              pinned,
              youths: s.youths.map((x) => (x.id === youthId ? { ...x, banned: { at: Date.now(), reason: "Kapıya profildeki kişiden farklı biri geldi" } } : x)),
              tasks: s.tasks.map((x) =>
                x.youthId === youthId && (x.status === "accepted" || x.status === "picked")
                  ? { ...x, status: "open", youthId: undefined, faceOk: undefined, doorCode: code(), updatedAt: Date.now() }
                  : x,
              ),
            };
          });
          log(`${elderById(t.elderId).short}: kapıya farklı biri geldi · ${trGen(y?.name.split(" ")[0] ?? "Genç")} hesabı kapatıldı, talep yeniden açıldı`, taskId, t.neighborhoodId);
        },

        setYouthSchool: (youthId, school) =>
          set((s) => ({ youths: s.youths.map((y) => (y.id === youthId ? { ...y, school } : y)) })),

        pinYouth: (elderId, youthId) => {
          set((s) => ({ pinned: { ...s.pinned, [elderId]: youthId } }));
          const first = get().youths.find((y) => y.id === youthId)?.name.split(" ")[0] ?? "Genci";
          log(`Aile, ${trAcc(first)} "Mahallemin Genci" olarak sabitledi`, undefined, elderById(elderId).neighborhoodId);
        },

        unpinYouth: (elderId) => {
          const prev = get().pinned[elderId];
          if (!prev) return;
          set((s) => {
            const next = { ...s.pinned };
            delete next[elderId];
            return { pinned: next };
          });
          const first = get().youths.find((y) => y.id === prev)?.name.split(" ")[0] ?? "Genci";
          log(`Aile, ${trAcc(first)} "Mahallemin Genci" olmaktan çıkardı`, undefined, elderById(elderId).neighborhoodId);
        },

        addRoutine: (r) => set((s) => ({ routines: [...s.routines, { ...r, id: "r-" + uid() }] })),

        removeRoutine: (routineId) => set((s) => ({ routines: s.routines.filter((r) => r.id !== routineId) })),

        donate: (n) => {
          set((s) => ({ pool: { ...s.pool, balance: s.pool.balance + n, donors: s.pool.donors + 1 } }));
          log(`${n} görev hediye edildi`, undefined, get().neighborhoodId);
        },

        setSubscription: (subscription) => set({ subscription }),

        cancelTask: (taskId) => {
          const t = get().tasks.find((x) => x.id === taskId);
          if (!t || t.status === "picked" || t.status === "delivered") return;
          set((s) => ({ tasks: s.tasks.filter((x) => x.id !== taskId) }));
          log(`${elderById(t.elderId).short} talebini iptal etti: ${t.title}`, undefined, t.neighborhoodId);
        },

        requestCallback: (elderId) => {
          const e = elderById(elderId);
          log(`${e.short}, ${e.familyName ?? "ailesi"} kendisini arasın istiyor`, undefined, e.neighborhoodId);
        },

        redeemCoupon: (youthId, couponId) =>
          set((s) => {
            const w = s.wallets[youthId];
            if (!w) return s;
            return { wallets: { ...s.wallets, [youthId]: { ...w, couponIds: w.couponIds.filter((c) => c !== couponId) } } };
          }),

        setPrefs: (fn) => set((s) => ({ prefs: fn(s.prefs) })),

        reset: (verifiedDemo = false) => set(initial(verifiedDemo)),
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
