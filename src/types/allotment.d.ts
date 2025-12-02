declare module "allotment" {
  import { ComponentType, ReactNode } from "react";

  export interface AllotmentProps {
    children?: ReactNode;
    vertical?: boolean;
    defaultSizes?: number[];
    minSize?: number;
    maxSize?: number;
    snap?: boolean;
    proportionalLayout?: boolean;
    separator?: boolean;
    onChange?: (sizes: number[]) => void;
  }

  export interface AllotmentPaneProps {
    children?: ReactNode;
    minSize?: number;
    maxSize?: number;
    priority?: LayoutPriority;
    preferredSize?: number | string;
    snap?: boolean;
    visible?: boolean;
  }

  export enum LayoutPriority {
    Low = 0,
    Normal = 1,
    High = 2,
  }

  export const Allotment: ComponentType<AllotmentProps> & {
    Pane: ComponentType<AllotmentPaneProps>;
  };
}
