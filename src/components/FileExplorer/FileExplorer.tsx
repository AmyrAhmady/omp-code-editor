import { FileEntry } from "@tauri-apps/api/fs";
import Folder from "./Folder";

interface FileExplorerProps {
  entries: FileEntry[];
  title: string;
}

export function FileExplorer({ entries, title }: FileExplorerProps) {
  return (
    <div className="flex flex-col h-full">
      <header>{title}</header>
      <div className="flex flex-col grow overflow-y-auto">
        {entries.map((entry) => (
          <Folder
            key={entry.path}
            path={entry.path}
            name={entry.name}
            open={true}
          />
        ))}
      </div>
    </div>
  );
}
