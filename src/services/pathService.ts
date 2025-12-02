import { sep } from "@tauri-apps/api/path";

export const pathService = {
  getBaseName(path: string): string {
    return path.substring(path.lastIndexOf(sep) + 1);
  },

  getSeparator(): string {
    return sep;
  },
};
