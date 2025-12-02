import { Dispatch, SetStateAction } from "react";
import { File } from "./file.types";

export type Theme = "system" | "light" | "dark";

export interface ICommand {
  title: string;
  shortcut?: string;
  action?: (...args: any[]) => void | Promise<void>;
  disabled?: boolean;
  submenu?: ICommand[];
}

export interface IColorContext {
  color: string;
  setColor: Dispatch<SetStateAction<string>>;
}

export interface IThemeContext {
  theme: Theme;
  setTheme: Dispatch<SetStateAction<Theme>>;
  darkTheme?: boolean;
  darkThemeMediaQueryList?: MediaQueryList;
}

export interface IFileContext {
  currentFolderPath: string;
  openedFiles: File[];
  setOpenedFiles: Dispatch<SetStateAction<File[]>>;
  currentFileIndex: number;
  setCurrentFileIndex: Dispatch<SetStateAction<number>>;
}
