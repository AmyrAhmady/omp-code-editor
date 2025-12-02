import { useState, useCallback } from "react";
import { Child } from "@tauri-apps/api/shell";
import { buildService } from "../services/buildService";
import { fileService } from "../services/fileService";
import { CompilerFlags } from "../types/compiler.types";
import { STORAGE_KEYS } from "../constants/storage";

export function useBuild(
  onLog: (message: string) => void,
  onStatusChange: (status: string) => void
) {
  const [isBuilding, setIsBuilding] = useState(false);
  const [debuggingChild, setDebuggingChild] = useState<Child>();

  const build = useCallback(
    async (
      currentFolderPath: string,
      sourcePath: string,
      language: string,
      onComplete?: (binaryPath: string) => void
    ) => {
      setIsBuilding(true);
      onLog("Compiling...");
      onStatusChange("Compiling...");

      const buildFolderPath = await fileService.joinPaths(
        currentFolderPath,
        "build"
      );

      const program = await fileService.getBasename(sourcePath, `.${language}`);
      const binaryPath = await fileService.joinPaths(
        buildFolderPath,
        `${program}.exe`
      );

      let hasError = false;

      const storedFlags = localStorage.getItem(STORAGE_KEYS.COMPILER_FLAGS);
      let compilerFlags: CompilerFlags | undefined;
      if (storedFlags) {
        try {
          compilerFlags = JSON.parse(storedFlags);
        } catch (e) {
          compilerFlags = undefined;
        }
      }

      const child = await buildService.build({
        sourcePath,
        outputPath: binaryPath,
        language,
        compilerFlags,
        onStderr: (data) => {
          if (data.includes(": warning: ")) {
            onLog(data);
          } else if (data.includes(": error: ")) {
            hasError = true;
            onLog(data);
          } else {
            onLog(data);
          }
        },
        onClose: (code) => {
          setDebuggingChild(undefined);
          onStatusChange("");

          if (code === 0) {
            onLog(`Compilation finished (${binaryPath}).`);
            if (onComplete) {
              onComplete(binaryPath);
            }
          } else {
            if (hasError) {
              onLog("Compilation failed.");
            } else {
              onLog("Compilation aborted.");
            }
          }
          setIsBuilding(false);
        },
      });

      setDebuggingChild(child);
    },
    [onLog, onStatusChange]
  );

  const run = useCallback(
    async (binaryPath: string, cwd: string) => {
      if (!binaryPath) return;

      onLog("Running...");
      onStatusChange("Running...");

      const child = await buildService.run({
        binaryPath,
        cwd,
        onStdout: (data) => onLog(data),
        onClose: () => {
          setDebuggingChild(undefined);
          onLog("Running finished.");
          onStatusChange("");
        },
      });

      setDebuggingChild(child);
    },
    [onLog, onStatusChange]
  );

  const stop = useCallback(async () => {
    if (debuggingChild) {
      await buildService.killProcess(debuggingChild);
      setDebuggingChild(undefined);
    }
  }, [debuggingChild]);

  return {
    isBuilding,
    debuggingChild,
    build,
    run,
    stop,
  };
}
