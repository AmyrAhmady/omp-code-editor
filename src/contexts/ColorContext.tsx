import { createContext } from "react";
import { IColorContext } from "../types/app.types";

export const ColorContext = createContext<IColorContext | null>(null);
