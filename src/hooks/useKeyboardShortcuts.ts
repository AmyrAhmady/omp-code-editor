import { useEffect } from "react";
import { ICommand } from "../types/app.types";

interface UseKeyboardShortcutsParams {
  commands: Record<string, ICommand>;
  dependencies: any[];
}

export function useKeyboardShortcuts({ commands, dependencies }: UseKeyboardShortcutsParams) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.ctrlKey &&
        e.key !== "F5" &&
        !(
          e.key.toLowerCase() === "c" ||
          e.key.toLowerCase() === "v" ||
          e.key.toLowerCase() === "x"
        )
      ) {
        e.preventDefault();
        for (let key in commands) {
          if (
            commands[key].shortcut &&
            e.key !== "Control" &&
            e.key !== "Shift"
          ) {
            const buttons: string[] = [];
            if (e.ctrlKey) {
              buttons.push("CommandOrControl");
            }
            if (e.shiftKey) {
              buttons.push("Shift");
            }
            if (e.key) {
              buttons.push(e.key.toUpperCase());
            }
            if (buttons.join("+") === commands[key].shortcut) {
              if (!commands[key].disabled) {
                commands[key].action?.();
              }
              break;
            }
          }
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, dependencies);
}
