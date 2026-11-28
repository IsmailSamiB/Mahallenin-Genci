import { Sheet } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

/** Para ya da veri etkileyen işlemler için onay sayfası */
export function ConfirmSheet({
  open,
  title,
  children,
  confirmLabel,
  onConfirm,
  onClose,
}: {
  open: boolean;
  title: string;
  children: React.ReactNode;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onClose()} title={title}>
      <div className="grid gap-4">
        <div className="text-[15px] leading-relaxed text-muted">{children}</div>
        <Button
          size="lg"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
        <Button size="lg" variant="soft" onClick={onClose}>
          Vazgeç
        </Button>
      </div>
    </Sheet>
  );
}
