export interface CompilerFlags {
  compilerPath?: string;
  outputFile?: string;
  includePaths?: string[];
  outputAssembly?: boolean;
  caseSensitive?: boolean;
  compactEncoding?: boolean;
  debugLevel?: number;
  errorFile?: string;
  hwndNotify?: number;
  showIncludes?: boolean;
  codepage?: string;
  optimizationLevel?: number;
  prefixFile?: string;
  directory?: string;
  requireSemicolons?: boolean;
  stackSize?: number;
  symbolPrefix?: string;
  tabsize?: number;
  verbosityLevel?: number;
  disableWarnings?: boolean;
  warningsAsErrors?: boolean;
  characterSet?: string;
  deprecatedWarning?: boolean;
  customFlags?: string[];
}

export interface CompilerSettings {
  flags: CompilerFlags;
  customCommandLine?: string;
}

export const DEFAULT_PAWN_FLAGS: CompilerFlags = {
  compilerPath: "pawncc",
  optimizationLevel: 2,
  debugLevel: 2,
  tabsize: 4,
  verbosityLevel: 1,
  compactEncoding: true,
  caseSensitive: false,
  requireSemicolons: false,
  disableWarnings: false,
  warningsAsErrors: false,
  deprecatedWarning: true,
};
