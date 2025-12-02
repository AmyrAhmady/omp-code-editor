export const ZOOM_FACTOR_BASE = 1.2;

export const FILE_EXTENSIONS = {
  PAWN: [".pwn", ".p", ".inc", ".pawn"],
  EXECUTABLE: ".exe",
  CONFIG: "omp-editor.json",
} as const;

export const LAYOUT_SIZES = {
  SIDEBAR_DEFAULT: 200,
  LOG_PANEL_DEFAULT: 200,
  MIN_EXECUTABLE_SIZE: 512,
} as const;

export const DEBOUNCE_DELAYS = {
  PARSE_FILE: 300,
} as const;
