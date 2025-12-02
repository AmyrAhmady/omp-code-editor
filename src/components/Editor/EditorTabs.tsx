import { Fragment, memo, useCallback } from "react";
import { VscClose } from "react-icons/vsc";
import { FileIcon } from "../FileExplorer";
import { File } from "../../types/file.types";

interface EditorTabsProps {
  openedFiles: File[];
  currentFileIndex: number;
  setCurrentFileIndex: (index: number) => void;
  setOpenedFiles: (files: File[]) => void;
}

export const EditorTabs = memo(function EditorTabs({
  openedFiles,
  currentFileIndex,
  setCurrentFileIndex,
  setOpenedFiles,
}: EditorTabsProps) {
  const closeFile = useCallback((filePath: string) => {
    setOpenedFiles(openedFiles.filter((f) => f.path !== filePath));
  }, [openedFiles, setOpenedFiles]);

  const handleMiddleClick = useCallback((e: React.MouseEvent, filePath: string) => {
    if (e.button === 1) {
      closeFile(filePath);
    }
  }, [closeFile]);

  return (
    <div
      className={`flex gap-1 h-10 shrink-0 ${
        openedFiles.length > 0 && "bg-surface1"
      }`}
    >
      <span className="flex grow overflow-x-auto overflow-y-clip [&>*]:shrink-0">
        {openedFiles.map((file, i) => (
          <Fragment key={i}>
            {i === 0 && (
              <span
                className={`w-[1px] h-6 self-center ${
                  i !== currentFileIndex && "bg-outline-variant"
                }`}
              ></span>
            )}
            <span
              className={`button px-3 flex items-center gap-2 bg-surface1 min-w-[128px] max-w-xs rounded-t-lg ${
                i === currentFileIndex && "!bg-none !bg-surface"
              }`}
              style={{
                width: `calc(${(1 / openedFiles.length) * 100}% - 2px`,
              }}
              onClick={() => setCurrentFileIndex(i)}
              title={file.path}
              onMouseDown={(e) => handleMiddleClick(e, file.path)}
            >
              <FileIcon name={file.name} />
              <span className="grow whitespace-nowrap overflow-ellipsis overflow-hidden">
                {file.name}
              </span>
              <button
                className="w-6 h-6 rounded-full flex justify-center text-xl -mr-1"
                onClick={() => closeFile(file.path)}
              >
                <VscClose />
              </button>
            </span>
            <span
              className={`w-[1px] h-6 self-center ${
                i !== currentFileIndex &&
                i !== currentFileIndex - 1 &&
                "bg-outline-variant"
              }`}
            ></span>
          </Fragment>
        ))}
      </span>
    </div>
  );
});
