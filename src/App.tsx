import { useEffect } from "react";
import { HashRouter, Route, Routes, useLocation } from "react-router-dom";
import { Toaster, toast } from "sonner";
import { CircleCheck, CircleAlert, Info } from "lucide-react";
import Landing from "@/pages/Landing";
import Demo from "@/pages/Demo";
import Pool from "@/pages/Pool";
import Esnaf from "@/pages/Esnaf";
import RoleIntro from "@/pages/RoleIntro";
import NotFound from "@/pages/NotFound";
import { FamilyProfile, YouthProfile } from "@/pages/Profile";
import ElderApp from "@/roles/elder/ElderApp";
import FamilyApp from "@/roles/family/FamilyApp";
import YouthApp from "@/roles/youth/YouthApp";

/** Telefon genişliğinde tutar; masaüstünde ortalar */
function Phone({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-sunken">
      <div className="relative mx-auto min-h-dvh max-w-[440px] border-line bg-bg min-[442px]:border-x">{children}</div>
    </div>
  );
}

/** Ekranın herhangi bir yerine dokununca bildirimler kapanır (kaydırınca kapanmaz) */
function DismissOnTap() {
  useEffect(() => {
    let down: { x: number; y: number } | null = null;
    const onDown = (e: PointerEvent) => {
      down = { x: e.clientX, y: e.clientY };
    };
    const onUp = (e: PointerEvent) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved < 8) toast.dismiss();
    };
    const onCancel = () => {
      down = null;
    };
    document.addEventListener("pointerdown", onDown, true);
    document.addEventListener("pointerup", onUp, true);
    document.addEventListener("pointercancel", onCancel, true);
    return () => {
      document.removeEventListener("pointerdown", onDown, true);
      document.removeEventListener("pointerup", onUp, true);
      document.removeEventListener("pointercancel", onCancel, true);
    };
  }, []);
  return null;
}

function ScrollTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <HashRouter>
      <ScrollTop />
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/demo" element={<Demo />} />
        <Route path="/basla/:role" element={<Phone><RoleIntro /></Phone>} />
        <Route path="/esnaf" element={<Phone><Esnaf /></Phone>} />
        <Route path="/genc/profil" element={<Phone><YouthProfile /></Phone>} />
        <Route path="/aile/profil" element={<Phone><FamilyProfile /></Phone>} />
        <Route path="/havuz" element={<Phone><Pool /></Phone>} />
        <Route path="/yasli" element={<Phone><ElderApp /></Phone>} />
        <Route path="/aile" element={<Phone><FamilyApp /></Phone>} />
        <Route path="/genc" element={<Phone><YouthApp /></Phone>} />
        <Route path="*" element={<Phone><NotFound /></Phone>} />
      </Routes>
      <DismissOnTap />
      <Toaster
        position="top-center"
        style={{ ["--width" as string]: "min(412px, calc(100vw - 28px))" }}
        duration={3000}
        gap={8}
        offset={14}
        mobileOffset={14}
        icons={{
          success: <CircleCheck className="size-5 text-primary" />,
          error: <CircleAlert className="size-5 text-rose" />,
          info: <Info className="size-5 text-muted" />,
        }}
        toastOptions={{
          unstyled: true,
          classNames: {
            toast:
              "flex w-full items-start gap-3 rounded-2xl border border-line bg-[#fbf9f4] px-4 py-3 text-text shadow-[0_10px_30px_-12px_rgb(27_29_34/0.28)] font-sans",
            title: "text-[15px] font-semibold leading-snug",
            description: "mt-0.5 text-[13px] leading-snug text-muted",
            icon: "mt-0.5 shrink-0",
            content: "flex-1",
            actionButton: "ml-auto shrink-0 self-center rounded-full bg-primary-soft px-3.5 py-2 text-[13px] font-semibold text-primary-dark",
          },
        }}
      />
    </HashRouter>
  );
}
