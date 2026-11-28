import { Link } from "react-router-dom";
import { Home } from "lucide-react";
import { Plate } from "@/components/Plate";
import { Button } from "@/components/ui/button";
import { Logo } from "@/components/Logo";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col bg-bg px-5 pb-8 pt-6 text-text">
      <Logo />
      <div className="my-auto flex flex-col items-start py-12">
        <Plate>404</Plate>
        <h1 className="mt-6 text-[28px] font-bold leading-tight">Aradığınız sokak veya sayfa bulunamadı.</h1>
        <p className="mt-2 text-[16px] leading-relaxed text-muted">
          Bağlantı değişmiş ya da eksik yazılmış olabilir. Ana ekrandan mahallenizi ve rolünüzü seçerek devam edebilirsiniz.
        </p>
        <Button asChild size="lg" className="mt-6">
          <Link to="/">
            <Home className="size-5" /> Ana ekrana dön
          </Link>
        </Button>
      </div>
    </main>
  );
}
