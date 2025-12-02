import {
  useEffect,
  useRef,
  useState,
  useMemo,
} from "react";

import { FileEntry } from "@tauri-apps/api/fs";
import { invoke } from "@tauri-apps/api/tauri";

import i18next from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next, useTranslation } from "react-i18next";
import { resources } from "./utils/i18n";

import { updateTheme as updateScheme } from "tailwind-material-colors/lib/updateTheme.esm";
import { colors } from "./utils/materialTheme";

import "allotment/dist/style.css";

import { FileExplorer } from "./components/FileExplorer";
import { TitleBar, MainLayout } from "./components/Layout";
import { DialogManager } from "./components/Dialogs";
import { EditorPanel, EditorTabs } from "./components/Editor";

import { loader } from "@monaco-editor/react";
import * as monaco from "monaco-editor";
import { format, init } from "wastyle";
import astyleBinaryUrl from "wastyle/dist/astyle.wasm?url";
import { initializePawn } from "./pawn/initializer";
import { Theme } from "./types/app.types";
import { File } from "./types/file.types";
import {
  ColorContext,
  ThemeContext,
  CommandContext,
  FileContext,
} from "./contexts";
import { STORAGE_KEYS, ZOOM_FACTOR_BASE, FILE_EXTENSIONS } from "./constants";
import { useEditorZoom, useBuild, useCommands, useKeyboardShortcuts } from "./hooks";
import { fileService, projectService, ProjectConfig } from "./services";

init(astyleBinaryUrl);

i18next
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",

    interpolation: {
      escapeValue: false,
    },
  });

loader.config({ monaco });

initializePawn();

function App() {
  const { t } = useTranslation();

  const [color, setColor] = useState<string>(
    localStorage.getItem(STORAGE_KEYS.COLOR) || "blueAccent"
  );
  const [theme, setTheme] = useState<Theme>(
    (localStorage.getItem(STORAGE_KEYS.THEME) as Theme) || "system"
  );
  const [darkTheme, setDarkTheme] = useState<boolean>();

  const editorRef = useRef<monaco.editor.IStandaloneCodeEditor | null>(null);
  const [position, setPosition] = useState<monaco.Position>();

  const logRef = useRef<HTMLTextAreaElement>(null);

  const [isSplashOpen, setIsSplashOpen] = useState<boolean>(true);
  const [isAboutOpen, setIsAboutOpen] = useState<boolean>(false);
  const [isCompilerSettingsOpen, setIsCompilerSettingsOpen] = useState<boolean>(false);
  const [isLogOpen, setIsLogOpen] = useState<boolean>(true);

  const [currentFolderPath, setCurrentFolderPath] = useState<string>(
    localStorage.getItem(STORAGE_KEYS.CURRENT_FOLDER_PATH) || ""
  );
  const [currentProjectConfig, setCurrentProjectConfig] = useState<ProjectConfig | null>(null);
  const [entries, setEntries] = useState<FileEntry[]>([]);
  const [openedFiles, setOpenedFiles] = useState<File[]>([]);
  const [currentFileIndex, setCurrentFileIndex] = useState<number>(
    parseInt(localStorage.getItem(STORAGE_KEYS.CURRENT_FILE_INDEX)!) || 0
  );

  const [isNewProjectOpen, setIsNewProjectOpen] = useState<boolean>(false);
  const [isOpenFolderOpen, setIsOpenFolderOpen] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);

  const [status, setStatus] = useState<string>();

  const { zoomLevel, zoomIn, zoomOut, resetZoom } = useEditorZoom();
  const { isBuilding, debuggingChild, build, run, stop } = useBuild(
    (data: string) => {
      logRef.current!.value += data + "\n";
      logRef.current?.scrollTo(0, logRef.current.scrollHeight);
    },
    setStatus
  );

  function log(data: string) {
    logRef.current!.value += data + "\n";
    logRef.current?.scrollTo(0, logRef.current.scrollHeight);
  }

  useEffect(() => {
    const loadStoredFiles = async () => {
      const storedPaths = JSON.parse(
        localStorage.getItem(STORAGE_KEYS.OPENED_FILES) || "[]"
      );
      const files = await Promise.all(
        storedPaths.map(async (path: string) => {
          try {
            const file = await fileService.openFile(path);
            monaco.editor.createModel(
              file.value,
              "pawn",
              monaco.Uri.parse(`file:///${path}`)
            );
            return file;
          } catch (error) {
            console.error(`Failed to load file: ${path}`, error);
            return null;
          }
        })
      );
      setOpenedFiles(files.filter((f): f is File => f !== null));
    };
    loadStoredFiles();
  }, []);

  async function openFolder(path: string, start = openedFiles.length === 0) {
    localStorage.setItem(STORAGE_KEYS.CURRENT_FOLDER_PATH, path);
    const entries = await fileService.readDirectory(path);
    const folderName = await fileService.getBasename(path);
    setEntries([
      {
        path,
        name: folderName,
        children: entries,
      },
    ]);
    const ompEditorJson = entries.find(
      (entry) => entry.name === FILE_EXTENSIONS.CONFIG
    );
    logRef.current!.value = "";
    if (ompEditorJson) {
      log(`${t("status.reading")} ${FILE_EXTENSIONS.CONFIG}...`);
      const projectConfig = await projectService.loadProjectConfig(path);
      if (projectConfig) {
        if (start && projectConfig.mainProgram) {
          openMainProgram(path, projectConfig);
        } else if (start) {
          setOpenedFiles([]);
        }
        setCurrentProjectConfig(projectConfig);
      }
    } else if (start) {
      setOpenedFiles([]);
    }
  }

  async function openMainProgram(
    projectPath: string,
    projectConfig: ProjectConfig
  ) {
    const mainProgramFileName = `${projectConfig.mainProgram}.${projectConfig.language || projectConfig.fileType}`;
    const path = await fileService.joinPaths(projectPath, mainProgramFileName);
    log(`${t("log.openMainProgramFile")} (${mainProgramFileName})...`);
    const file = await fileService.openFile(path);
    setOpenedFiles([file]);
  }

  async function save() {
    if (editorRef.current) {
      const uriPath = editorRef.current.getModel()?.uri.path;
      if (uriPath) {
        const path = uriPath.startsWith('/') ? uriPath.substring(1) : uriPath;
        await fileService.writeFile(path, editorRef.current.getValue());
      }
    }
  }

  const command = useCommands({
    isNewProjectOpen,
    isOpenFolderOpen,
    isAboutOpen,
    isCompilerSettingsOpen,
    isSaving,
    isBuilding,
    debuggingChild,
    openedFiles,
    currentFileIndex,
    currentFolderPath,
    currentProjectConfig,

    setIsNewProjectOpen,
    setIsOpenFolderOpen,
    setIsAboutOpen,
    setIsCompilerSettingsOpen,
    setIsSplashOpen,
    setCurrentFolderPath,
    setIsLogOpen,
    setIsSaving,
    setStatus,

    // Functions
    openFolder,
    save,
    build,
    run,
    stop,
    log,
    zoomIn,
    zoomOut,
    resetZoom,

    // Refs
    editorRef,
    logRef,
  });

  useEffect(() => {
    monaco.languages.registerDocumentFormattingEditProvider(
      ["p", "pwn", "inc"],
      {
        async provideDocumentFormattingEdits(model) {
          const [success, result] = format(model.getValue(), "pad-oper");
          log(`${t("status.formatting")}...`);
          if (success) {
            return [
              {
                range: model.getFullModelRange(),
                text: result,
              },
            ];
          }
        },
      }
    );
    const zoomFactor = Math.pow(ZOOM_FACTOR_BASE, zoomLevel);
    invoke("zoom", { factor: zoomFactor }).catch((error) => {
      console.error("Failed to set zoom:", error);
    });
    const currentFolderPath = localStorage.getItem(STORAGE_KEYS.CURRENT_FOLDER_PATH);
    if (currentFolderPath) {
      openFolder(currentFolderPath);
    }
  }, []);

  useEffect(() => {
    updateScheme(
      {
        primary: colors[color],
      },
      "class"
    );
    localStorage.setItem(STORAGE_KEYS.COLOR, color);
  }, [color]);

  const darkThemeMediaQueryList = matchMedia("(prefers-color-scheme: dark)");
  const resolvedTheme =
    theme === "system"
      ? darkThemeMediaQueryList.matches
        ? "dark"
        : "light"
      : theme;

  useEffect(() => {
    setDarkTheme(resolvedTheme === "dark");
    if (theme === "system") {
      localStorage.removeItem(STORAGE_KEYS.THEME);
      darkThemeMediaQueryList.onchange = () =>
        setDarkTheme(darkThemeMediaQueryList.matches);
      return () => {
        darkThemeMediaQueryList.onchange = null;
      };
    } else {
      localStorage.setItem(STORAGE_KEYS.THEME, theme);
    }
  }, [theme]);

  useEffect(() => {
    document.documentElement.className = resolvedTheme;
    document.documentElement.style.colorScheme = resolvedTheme;
  }, [darkTheme]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEYS.OPENED_FILES,
      JSON.stringify(openedFiles.map((openedFile) => openedFile.path))
    );
    if (openedFiles.length > 0 && currentFileIndex >= openedFiles.length) {
      setCurrentFileIndex(openedFiles.length - 1);
    }
  }, [openedFiles]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.CURRENT_FILE_INDEX, currentFileIndex.toString());
  }, [currentFileIndex]);

  useKeyboardShortcuts({
    commands: command,
    dependencies: [currentFileIndex, openedFiles, currentProjectConfig, command]
  });

  const colorContextValue = useMemo(() => ({ color, setColor }), [color, setColor]);

  const themeContextValue = useMemo(
    () => ({ theme, setTheme, darkTheme, darkThemeMediaQueryList }),
    [theme, setTheme, darkTheme, darkThemeMediaQueryList]
  );

  const fileContextValue = useMemo(
    () => ({
      currentFolderPath,
      openedFiles,
      setOpenedFiles,
      currentFileIndex,
      setCurrentFileIndex,
    }),
    [currentFolderPath, openedFiles, setOpenedFiles, currentFileIndex, setCurrentFileIndex]
  );

  return (
    <ColorContext.Provider value={colorContextValue}>
      <ThemeContext.Provider value={themeContextValue}>
        <CommandContext.Provider value={command}>
          <FileContext.Provider value={fileContextValue}>
            <div
              className="flex flex-col h-screen bg-surface1"
              onMouseDown={(e) => {
                if (e.button === 1) {
                  e.preventDefault();
                }
              }}
            >
              <TitleBar
                menu={[
                  command.new,
                  command.open,
                  command.save,
                  {
                    title: t("command.build"),
                    submenu: [
                      command.build,
                      command.compilerSettings,
                    ],
                  },
                  command.log,
                  command.about,
                ]}
              />
              <MainLayout
                sidebar={<FileExplorer entries={entries} title={t("explorer.title")} />}
                editor={
                  <div className="h-full flex flex-col bg-surface">
                    <EditorTabs
                      openedFiles={openedFiles}
                      currentFileIndex={currentFileIndex}
                      setCurrentFileIndex={setCurrentFileIndex}
                      setOpenedFiles={setOpenedFiles}
                    />
                    {currentFileIndex < openedFiles.length && (
                      <EditorPanel
                        file={openedFiles[currentFileIndex]}
                        darkTheme={darkTheme}
                        loading={`${t("loading")}...`}
                        onCursorPositionChange={setPosition}
                        editorRef={editorRef}
                      />
                    )}
                  </div>
                }
                logOpen={isLogOpen}
                setLogOpen={setIsLogOpen}
                logRef={logRef}
                dialogs={
                  <DialogManager
                    isSplashOpen={isSplashOpen}
                    setIsSplashOpen={setIsSplashOpen}
                    isNewProjectOpen={isNewProjectOpen}
                    setIsNewProjectOpen={setIsNewProjectOpen}
                    isAboutOpen={isAboutOpen}
                    setIsAboutOpen={setIsAboutOpen}
                    isCompilerSettingsOpen={isCompilerSettingsOpen}
                    setIsCompilerSettingsOpen={setIsCompilerSettingsOpen}
                    onNewProjectCreate={async (location: string) => {
                      await openFolder(location, true);
                      setIsSplashOpen(false);
                      setCurrentFolderPath(location);
                    }}
                  />
                }
                statusBar={
                  <div className="bg-surface5 h-8 flex items-center px-4 justify-between">
                    <span>{status}</span>
                    {position && (
                      <span>
                        {t("status.line")} {position.lineNumber},{" "}
                        {t("status.column")} {position.column}
                      </span>
                    )}
                  </div>
                }
              />
            </div>
          </FileContext.Provider>
        </CommandContext.Provider>
      </ThemeContext.Provider>
    </ColorContext.Provider>
  );
}

export default App;
