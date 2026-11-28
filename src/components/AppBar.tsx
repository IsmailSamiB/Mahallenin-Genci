import { ChevronLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";

/** Yerel uygulama üst çubuğu: geri + ortada başlık */
export function AppBar({ title, right }: { title: string; right?: React.ReactNode }) {
  const nav = useNavigate();
  return (
    <header className="sticky top-0 z-[600] grid h-14 grid-cols-[48px_1fr_48px] items-center border-b border-line bg-bg/90 px-2 backdrop-blur">
      <button
        onClick={() => (window.history.length > 1 ? nav(-1) : nav("/"))}
        aria-label="Geri"
        className="grid size-11 place-items-center rounded-full text-primary hover:bg-sunken"
      >
        <ChevronLeft className="size-6" />
      </button>
      <h1 className="truncate text-center text-[17px] font-semibold">{title}</h1>
      <div className="flex justify-end">{right}</div>
    </header>
  );
}
