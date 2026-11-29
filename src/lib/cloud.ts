// Cihazlar arası canlı senkron (Firebase / Firestore).
// Yalnızca asıl uygulamada çalışır; demo sahnesi (/demo ve telefon çerçeveleri) yerel simülasyon kalır.
// Firebase'e ulaşılamazsa uygulama bugünkü gibi tek cihazda çalışmaya devam eder.
import { useApp } from "@/store/useApp";

// Web uygulaması ayarı: tarayıcıda zaten herkese görünür, gizli anahtar değildir. Erişimi Firestore kuralları sınırlar.
const firebaseConfig = {
  apiKey: "AIzaSyBHu3h8kddau7piVGGqnVhPGcKL-L4nNtI",
  authDomain: "mahallenin-genci-demo.firebaseapp.com",
  projectId: "mahallenin-genci-demo",
  storageBucket: "mahallenin-genci-demo.firebasestorage.app",
  messagingSenderId: "805901418459",
  appId: "1:805901418459:web:1bd54e23443d0d962071fe",
};

const VERSION = 5; // veri biçimi (useApp'teki kayıt anahtarıyla aynı sürüm)
// Ortak demo odası. Mahalle seçimi cihaza özeldir, paylaşılmaz.
const SHARED = ["tasks", "routines", "youths", "pinned", "wallets", "pool", "feed", "subscription", "prefs"] as const;

const snapshot = () => {
  const s = useApp.getState() as unknown as Record<string, unknown>;
  return JSON.stringify(Object.fromEntries(SHARED.map((k) => [k, s[k]])));
};

const isDemoStage = () => window.self !== window.top || window.location.hash.startsWith("#/demo");

export async function startCloudSync() {
  if (isDemoStage()) return;
  try {
    const [{ initializeApp }, { getFirestore, doc, onSnapshot, setDoc, serverTimestamp }] = await Promise.all([
      import("firebase/app"),
      import("firebase/firestore"),
    ]);
    const room = doc(getFirestore(initializeApp(firebaseConfig)), "rooms", "demo-oda");

    let synced = ""; // buluttaki son bilinen veri
    let ready = false; // ilk okuma gelmeden yazma: buluttaki veriyi ezmeyelim
    let timer = 0;

    const push = () => {
      if (!ready || isDemoStage()) return;
      const data = snapshot();
      if (data === synced) return;
      synced = data;
      setDoc(room, { v: VERSION, data, updatedAt: serverTimestamp() }).catch((e) => console.warn("[Senkron] yazılamadı", e.code ?? e));
    };

    onSnapshot(
      room,
      (snap) => {
        if (snap.metadata.hasPendingWrites || isDemoStage()) return;
        const remote = snap.data() as { v?: number; data?: string } | undefined;
        if (remote?.v === VERSION && remote.data) {
          if (remote.data !== snapshot()) {
            synced = remote.data;
            useApp.setState(JSON.parse(remote.data));
          } else synced = remote.data;
          ready = true;
        } else if (!snap.metadata.fromCache) {
          ready = true;
          push(); // oda boş ya da eski sürüm: bu cihazın verisiyle kur
        }
        document.documentElement.dataset.cloud = "on";
      },
      (e) => console.warn("[Senkron] dinlenemedi", e.code),
    );

    useApp.subscribe(() => {
      window.clearTimeout(timer);
      timer = window.setTimeout(push, 150);
    });
  } catch (e) {
    console.warn("[Senkron] kapalı, yerel çalışılıyor", e);
  }
}
