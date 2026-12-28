"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { toastUndo } from "@/lib/undo-toast";
import { useBoardStore } from "@/store/use-board";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ClearDialog({ open, onOpenChange }: Props) {
  const clear = useBoardStore((s) => s.clear);

  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="dialog-backdrop" />
        <AlertDialog.Popup className="dialog-popup dialog-narrow">
          <AlertDialog.Title className="dialog-title">
            Borrar el bingo?
          </AlertDialog.Title>
          <AlertDialog.Description className="dialog-copy">
            Se van las metas y lo marcado. El título se queda.
          </AlertDialog.Description>
          <div className="dialog-actions">
            <AlertDialog.Close className="btn">Cancelar</AlertDialog.Close>
            <AlertDialog.Close
              className="btn btn-danger"
              onClick={() => {
                clear();
                toastUndo("Bingo vacío");
              }}
            >
              Borrar
            </AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
