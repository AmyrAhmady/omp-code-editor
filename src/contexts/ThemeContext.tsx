import { createContext } from "react";
import { IThemeContext } from "../types/app.types";

export const ThemeContext = createContext<IThemeContext>({
  theme: "system",
  setTheme: () => null,
});
