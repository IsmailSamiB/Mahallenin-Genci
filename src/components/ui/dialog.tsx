import * as D from "@radix-ui/react-dialog";
import { X } from "lucide-react";

export function Sheet({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: React.ReactNode }) {
  return (
    <D.Root open={open} onOpenChange={onOpenChange}>
      <D.Portal>
        <D.Overlay className="sheet-overlay fixed inset-0 z-[1000] bg-text/40" />
        <D.Content className="fixed inset-x-0 bottom-0 z-[1001] mx-auto max-h-[88vh] max-w-[440px] overflow-y-auto rounded-t-3xl bg-surface p-5 pb-8 text-text shadow-float sheet-content">
          <div className="mx-auto -mt-1 mb-3 h-1.5 w-10 rounded-full bg-line" />
          <div className="mb-4 flex items-center justify-between gap-4">
            <D.Title className="text-xl font-bold">{title}</D.Title>
            <D.Close aria-label="Kapat" className="grid size-11 place-items-center rounded-full bg-sunken hover:bg-line">
              <X className="size-5" />
            </D.Close>
          </div>
          <D.Description className="sr-only">{title}</D.Description>
          {children}
        </D.Content>
      </D.Portal>
    </D.Root>
  );
}
