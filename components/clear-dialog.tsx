"use client";

import { AlertDialog } from "@base-ui/react/alert-dialog";
import { toastUndo } from "@/lib/undo-toast";
import { useBoardStore } from "@/store/use-board";
import { useCopy } from "@/store/use-locale";

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
};

export function ClearDialog({ open, onOpenChange }: Props) {
  const clear = useBoardStore((s) => s.clear);
  const copy = useCopy();

  return (
    <AlertDialog.Root open={open} onOpenChange={onOpenChange}>
      <AlertDialog.Portal>
        <AlertDialog.Backdrop className="dialog-backdrop" />
        <AlertDialog.Popup className="dialog-popup dialog-narrow">
          <AlertDialog.Title className="dialog-title">
            {copy.clearTitle}
          </AlertDialog.Title>
          <AlertDialog.Description className="dialog-copy">
            {copy.clearBody}
          </AlertDialog.Description>
          <div className="dialog-actions">
            <AlertDialog.Close className="btn">{copy.cancel}</AlertDialog.Close>
            <AlertDialog.Close
              className="btn btn-danger"
              onClick={() => {
                clear();
                toastUndo(copy.emptyBingo);
              }}
            >
              {copy.erase}
            </AlertDialog.Close>
          </div>
        </AlertDialog.Popup>
      </AlertDialog.Portal>
    </AlertDialog.Root>
  );
}
