import { createContext } from "react";
import { ICommand } from "../types/app.types";

export const CommandContext = createContext<Record<string, ICommand>>({});
