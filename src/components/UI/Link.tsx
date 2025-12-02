import { shell } from "@tauri-apps/api";
import { AnchorHTMLAttributes, ReactNode } from "react";

interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  to?: string;
  children?: ReactNode;
}

function Link({ to, children }: LinkProps) {
  return <a onClick={() => shell.open(to || children as string)}>{children}</a>;
}

export default Link;
