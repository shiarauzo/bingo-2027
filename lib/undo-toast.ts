import { toast } from "sonner";
import { COPY } from "@/lib/i18n";
import { useBoardStore } from "@/store/use-board";
import { useLocaleStore } from "@/store/use-locale";

export function toastUndo(message: string) {
  const copy = COPY[useLocaleStore.getState().locale];
  toast(message, {
    duration: 5200,
    action: {
      label: copy.undo,
      onClick: () => {
        if (!useBoardStore.getState().undo()) return;
      },
    },
  });
}
