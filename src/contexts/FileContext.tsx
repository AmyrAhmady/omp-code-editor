import { createContext } from "react";
import { IFileContext } from "../types/app.types";

export const FileContext = createContext<IFileContext | null>(null);
