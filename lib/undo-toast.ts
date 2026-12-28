import { toast } from "sonner";
import { useBoardStore } from "@/store/use-board";

export function toastUndo(message: string) {
  toast(message, {
    duration: 5200,
    action: {
      label: "Deshacer",
      onClick: () => {
        if (!useBoardStore.getState().undo()) return;
      },
    },
  });
}
