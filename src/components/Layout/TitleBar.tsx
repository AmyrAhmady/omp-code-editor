import { appWindow } from "@tauri-apps/api/window";
import { useContext, useEffect, useState } from "react";
import { MdDarkMode, MdLightMode } from "react-icons/md";
import {
  VscChromeClose,
  VscChromeMaximize,
  VscChromeMinimize,
  VscChromeRestore,
} from "react-icons/vsc";
import { ThemeContext, FileContext } from "../../contexts";
import { ICommand } from "../../types/app.types";
import { OMPIcon } from "../UI";
import { MenuButton } from "./MenuButton";

interface TitleBarProps {
  menu: ICommand[];
}

function TitleBar({ menu }: TitleBarProps) {
  const { theme, setTheme, darkTheme, darkThemeMediaQueryList } =
    useContext(ThemeContext) || {};
  const [isMaximized, setIsMaximized] = useState<boolean>();
  const { currentFolderPath, openedFiles, currentFileIndex } =
    useContext(FileContext) || {};

  async function updateIsMaximized() {
    const isMaximized = await appWindow.isMaximized();
    if (isMaximized) {
      setIsMaximized(true);
    } else {
      setIsMaximized(false);
    }
  }

  useEffect(() => {
    appWindow.onResized(updateIsMaximized);
    updateIsMaximized();
  }, []);

  return (
    <div
      data-tauri-drag-region
      className="flex h-10 bg-surface5 gap-8 [&>*]:flex-1"
    >
      <span data-tauri-drag-region className="flex">
        <span
          data-tauri-drag-region
          className="flex items-center pl-3 pr-2 text-primary"
        >
          <OMPIcon className="fill-primary w-6 pointer-events-none" />
        </span>
        <span className="flex items-center">
          {menu.map(
            (button: ICommand) =>
              button && <MenuButton key={button.title} command={button} />
          )}
        </span>
      </span>
      <span
        data-tauri-drag-region
        className="whitespace-nowrap overflow-ellipsis overflow-hidden self-center text-center"
      >
        {[
          openedFiles &&
            typeof currentFileIndex === "number" &&
            openedFiles.length > 0 &&
            openedFiles[currentFileIndex]?.name,
          currentFolderPath?.split(/[/\\]/).pop(),
          "open.mp Pawn Editor",
        ]
          .filter((s) => s)
          .join(" - ")}
      </span>
      <span
        data-tauri-drag-region
        className="flex text-[16px] justify-end [&>*]:w-14 [&>*]:justify-center"
      >
        <button
          className="text-primary"
          onClick={() => {
            if (theme === "system") {
              setTheme!(darkTheme ? "light" : "dark");
            } else if (theme === "light") {
              setTheme!(darkThemeMediaQueryList!.matches ? "system" : "dark");
            } else if (theme === "dark") {
              setTheme!(darkThemeMediaQueryList!.matches ? "light" : "system");
            }
          }}
        >
          {darkTheme ? <MdLightMode /> : <MdDarkMode />}
        </button>
        <button onClick={() => appWindow.minimize()}>
          <VscChromeMinimize />
        </button>
        {isMaximized ? (
          <button onClick={() => appWindow.unmaximize()}>
            <VscChromeRestore />
          </button>
        ) : (
          <button onClick={() => appWindow.maximize()}>
            <VscChromeMaximize />
          </button>
        )}
        <button onClick={() => appWindow.close()}>
          <VscChromeClose />
        </button>
      </span>
    </div>
  );
}

export default TitleBar;
