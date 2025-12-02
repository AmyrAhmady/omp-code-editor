import { Command, Child } from "@tauri-apps/api/shell";
import { fileService } from "./fileService";
import { CompilerFlags, DEFAULT_PAWN_FLAGS } from "../types/compiler.types";

export interface BuildOptions {
  sourcePath: string;
  outputPath: string;
  language: string;
  compilerFlags?: CompilerFlags;
  onStdout?: (data: string) => void;
  onStderr?: (data: string) => void;
  onClose?: (code: number) => void;
}

export interface RunOptions {
  binaryPath: string;
  cwd: string;
  onStdout?: (data: string) => void;
  onStderr?: (data: string) => void;
  onClose?: () => void;
}

function buildPawnArgs(sourcePath: string, outputPath: string, flags: CompilerFlags = {}): string[] {
  const args: string[] = [];
  const mergedFlags = { ...DEFAULT_PAWN_FLAGS, ...flags };

  args.push(sourcePath);

  if (mergedFlags.outputFile || outputPath) {
    args.push(`-o${mergedFlags.outputFile || outputPath}`);
  }

  if (mergedFlags.includePaths && mergedFlags.includePaths.length > 0) {
    mergedFlags.includePaths.forEach(path => args.push(`-i${path}`));
  }

  if (mergedFlags.outputAssembly) args.push('-a');
  if (mergedFlags.caseSensitive) args.push('-C+');
  else if (mergedFlags.caseSensitive === false) args.push('-C-');
  if (mergedFlags.compactEncoding) args.push('-c8');
  if (mergedFlags.debugLevel !== undefined) args.push(`-d${mergedFlags.debugLevel}`);
  if (mergedFlags.errorFile) args.push(`-e${mergedFlags.errorFile}`);
  if (mergedFlags.hwndNotify) args.push(`-H${mergedFlags.hwndNotify}`);
  if (mergedFlags.showIncludes) args.push('-l');
  if (mergedFlags.codepage) args.push(`-k${mergedFlags.codepage}`);
  if (mergedFlags.optimizationLevel !== undefined) args.push(`-O${mergedFlags.optimizationLevel}`);
  if (mergedFlags.prefixFile) args.push(`-p${mergedFlags.prefixFile}`);
  if (mergedFlags.directory) args.push(`-D${mergedFlags.directory}`);
  if (mergedFlags.requireSemicolons) args.push('-;+');
  else if (mergedFlags.requireSemicolons === false) args.push('-;-');
  if (mergedFlags.stackSize !== undefined) args.push(`-S${mergedFlags.stackSize}`);
  if (mergedFlags.symbolPrefix) args.push(`-s${mergedFlags.symbolPrefix}`);
  if (mergedFlags.tabsize !== undefined) args.push(`-t${mergedFlags.tabsize}`);
  if (mergedFlags.verbosityLevel !== undefined) args.push(`-v${mergedFlags.verbosityLevel}`);
  if (mergedFlags.disableWarnings) args.push('-w-');
  if (mergedFlags.warningsAsErrors) args.push('-E');
  if (mergedFlags.characterSet) args.push(`-X${mergedFlags.characterSet}`);
  if (mergedFlags.deprecatedWarning === false) args.push('-Z-');
  else if (mergedFlags.deprecatedWarning) args.push('-Z+');

  if (mergedFlags.customFlags && mergedFlags.customFlags.length > 0) {
    args.push(...mergedFlags.customFlags);
  }

  return args;
}

export const buildService = {
  async build(options: BuildOptions): Promise<Child> {
    const { sourcePath, outputPath, language, compilerFlags, onStdout, onStderr, onClose } = options;

    const buildDir = await fileService.joinPaths(
      await fileService.getBasename(outputPath, ".exe"),
      "..",
      "build"
    );

    if (!(await fileService.fileExists(buildDir))) {
      await fileService.createDirectory(buildDir, true);
    }

    let commandName: string;
    let args: string[];

    if (language === "pwn" || language === "p" || language === "inc") {
      const mergedFlags = { ...DEFAULT_PAWN_FLAGS, ...compilerFlags };
      commandName = mergedFlags.compilerPath || "pawncc";
      args = buildPawnArgs(sourcePath, outputPath, compilerFlags);
    } else {
      commandName = `build_${language}`;
      args = ["-g", sourcePath, "-o", outputPath];
    }

    const command = new Command(commandName, args);

    if (onStderr) {
      command.stderr.on("data", onStderr);
    }

    if (onStdout) {
      command.stdout.on("data", onStdout);
    }

    if (onClose) {
      command.on("close", (data) => onClose(data.code));
    }

    return await command.spawn();
  },

  async run(options: RunOptions): Promise<Child> {
    const { binaryPath, cwd, onStdout, onStderr, onClose } = options;

    const command = new Command("run", [binaryPath], {
      cwd,
    });

    if (onStdout) {
      command.stdout.on("data", onStdout);
    }

    if (onStderr) {
      command.stderr.on("data", onStderr);
    }

    if (onClose) {
      command.on("close", onClose);
    }

    return await command.spawn();
  },

  async killProcess(child: Child): Promise<void> {
    await child.kill();
  },
};
