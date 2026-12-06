import { useEffect } from "react";

interface KeyboardShortcutOptions {
  palette: boolean;
  startOpen: boolean;
  openPalette: () => void;
  closePalette: () => void;
  closeStart: () => void;
}

export function useKeyboardShortcuts({
  palette,
  startOpen,
  openPalette,
  closePalette,
  closeStart,
}: KeyboardShortcutOptions) {
  useEffect(() => {
    const keydown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openPalette();
      }
      if (event.key === "Escape") {
        if (palette) closePalette();
        else if (startOpen) closeStart();
      }
    };
    window.addEventListener("keydown", keydown);
    return () => window.removeEventListener("keydown", keydown);
  }, [palette, startOpen, openPalette, closePalette, closeStart]);
}
