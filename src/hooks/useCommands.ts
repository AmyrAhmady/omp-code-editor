import { open } from "@tauri-apps/api/dialog";
import { join } from "@tauri-apps/api/path";
import { useTranslation } from "react-i18next";
import { ICommand } from "../types/app.types";
import { ChildProcess } from "../types/process.types";
import { fileService } from "../services";
import type { ProjectConfig } from "../services";
import type { File } from "../types/file.types";
import type monaco from "monaco-editor";

interface UseCommandsParams {
  isNewProjectOpen: boolean;
  isOpenFolderOpen: boolean;
  isAboutOpen: boolean;
  isCompilerSettingsOpen: boolean;
  isSaving: boolean;
  isBuilding: boolean;
  debuggingChild: ChildProcess;
  openedFiles: File[];
  currentFileIndex: number;
  currentFolderPath: string;
  currentProjectConfig: ProjectConfig | null;

  // Setters
  setIsNewProjectOpen: (value: boolean) => void;
  setIsOpenFolderOpen: (value: boolean) => void;
  setIsAboutOpen: (value: boolean) => void;
  setIsCompilerSettingsOpen: (value: boolean) => void;
  setIsSplashOpen: (value: boolean) => void;
  setCurrentFolderPath: (value: string) => void;
  setIsLogOpen: (value: (prev: boolean) => boolean) => void;
  setIsSaving: (value: boolean) => void;
  setStatus: (value: string) => void;

  // Functions
  openFolder: (path: string, saveToStorage?: boolean) => Promise<void>;
  save: () => Promise<void>;
  build: (
    folderPath: string,
    sourcePath: string,
    language: string,
    callback?: (binaryPath: string) => void
  ) => Promise<void>;
  run: (binaryPath: string, currentFolderPath: string) => void;
  stop: () => void;
  log: (message: string) => void;
  zoomIn: () => number;
  zoomOut: () => number;
  resetZoom: () => number;

  // Refs
  editorRef: React.MutableRefObject<monaco.editor.IStandaloneCodeEditor | null>;
  logRef: React.MutableRefObject<HTMLTextAreaElement | null>;
}

export function useCommands(params: UseCommandsParams) {
  const { t } = useTranslation();

  const commands: Record<string, ICommand> = {
    new: {
      title: t("command.new"),
      shortcut: "CommandOrControl+N",
      action: () => params.setIsNewProjectOpen(true),
      disabled: params.isNewProjectOpen,
    },
    open: {
      title: t("command.open"),
      shortcut: "CommandOrControl+O",
      action: async () => {
        try {
          params.setIsOpenFolderOpen(true);
          const selected = await open({
            directory: true,
          });
          params.setIsOpenFolderOpen(false);
          if (typeof selected === "string") {
            await params.openFolder(selected, true);
            params.setIsSplashOpen(false);
            params.setCurrentFolderPath(selected);
          }
        } catch (error) {
          params.setIsOpenFolderOpen(false);
          console.error("Failed to open folder:", error);
        }
      },
      disabled: params.isOpenFolderOpen,
    },
    save: {
      title: t("command.save"),
      shortcut: "CommandOrControl+S",
      action: async (callback?: Function) => {
        if (params.editorRef.current && params.openedFiles.length > 0) {
          params.logRef.current!.value = "";
          try {
            if (params.editorRef.current) {
              const action = params.editorRef.current.getAction(
                "editor.action.formatDocument"
              );

              if (action) {
                action.run();
              }
            }
          } catch (e) {
            console.error(e);
          }
          params.setIsSaving(true);
          params.log(`${t("status.saving")}...`);
          params.setStatus(`${t("status.saving")}...`);
          await params.save();
          params.log(
            `${t("log.fileSaved")} (${params.openedFiles[params.currentFileIndex].path}).`
          );
          params.setIsSaving(false);
          params.setStatus("");
          if (callback) {
            callback();
          }
        }
      },
      disabled: params.openedFiles.length === 0 || params.isSaving,
    },
    build: {
      title: t("command.build"),
      shortcut: "CommandOrControl+B",
      action: async (callback?: (binaryPath: string) => void) => {
        try {
          if (params.openedFiles.length > 0 && params.currentProjectConfig) {
            const sourcePath = await join(
              params.currentFolderPath,
              `${params.currentProjectConfig.mainProgram}.${params.currentProjectConfig.language}`
            );
            const language = await fileService.getExtension(sourcePath);
            await params.build(
              params.currentFolderPath,
              sourcePath,
              language,
              callback
            );
          }
        } catch (error) {
          console.error("Failed to build:", error);
        }
      },
      disabled: params.isBuilding,
    },
    stop: {
      title: t("command.stop"),
      shortcut: "CommandOrControl+K",
      action: () => params.stop(),
    },
    log: {
      title: t("command.log"),
      shortcut: "CommandOrControl+`",
      action: () => params.setIsLogOpen((prevLogOpen) => !prevLogOpen),
    },
    about: {
      title: t("command.about"),
      action: () => {
        params.setIsAboutOpen(true);
      },
      disabled: params.isAboutOpen,
    },
    compilerSettings: {
      title: t("command.compilerSettings"),
      action: () => {
        params.setIsCompilerSettingsOpen(true);
      },
      disabled: params.isCompilerSettingsOpen,
    },
    zoomIn: {
      title: t("command.zoomIn"),
      shortcut: "CommandOrControl+=",
      action: () => {
        const zoomFactor = params.zoomIn();
        params.log(
          `${t("command.zoomIn")} ${zoomFactor.toLocaleString("id-ID", {
            style: "percent",
          })}`
        );
      },
    },
    zoomOut: {
      title: t("command.zoomOut"),
      shortcut: "CommandOrControl+-",
      action: () => {
        const zoomFactor = params.zoomOut();
        params.log(
          `${t("command.zoomOut")} ${zoomFactor.toLocaleString("id-ID", {
            style: "percent",
          })}`
        );
      },
    },
    resetZoom: {
      title: t("command.resetZoom"),
      shortcut: "CommandOrControl+0",
      action: () => {
        const zoomFactor = params.resetZoom();
        params.log(
          `${t("command.resetZoom")} ${zoomFactor.toLocaleString("id-ID", {
            style: "percent",
          })}`
        );
      },
    },
  };

  return commands;
}
