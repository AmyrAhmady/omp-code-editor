import {
  exists,
  removeFile,
  renameFile,
  writeTextFile,
} from "@tauri-apps/api/fs";
import { join } from "@tauri-apps/api/path";
import { ButtonHTMLAttributes, useContext, useEffect, useState, memo, useCallback } from "react";
import { BiRename } from "react-icons/bi";
import { VscTrash } from "react-icons/vsc";
import { useTranslation } from "react-i18next";
import { FileContext } from "../../contexts";
import { fileService } from "../../services";
import FileIcon from "./FileIcon";

interface EntryProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  path?: string;
  name?: string;
  level?: number;
  folderPath: string;
  onCreate?: () => void;
}

function File({ path, name, level = 0, folderPath, onCreate }: EntryProps) {
  const { t } = useTranslation();

  const [newName, setNewName] = useState<string | undefined>(name);
  const [isRenaming, setIsRenaming] = useState<boolean>(false);
  const [menuPosition, setMenuPosition] = useState<{ x: number; y: number } | null>(null);

  const { openedFiles, setOpenedFiles, currentFileIndex, setCurrentFileIndex } =
    useContext(FileContext) || {};

  useEffect(() => {
    if (!name) {
      setIsRenaming(true);
    }
  }, [name]);

  const open = useCallback(async (path: string) => {
    try {
      const file = await fileService.openFile(path);
      setOpenedFiles!([...openedFiles!, file]);
      setCurrentFileIndex!(openedFiles!.length);
    } catch (error) {
      console.error('Failed to open file:', error);
    }
  }, [openedFiles, setOpenedFiles, setCurrentFileIndex]);

  return (
    <>
      <div
        className={`button h-7 gap-2 pr-2 shrink-0 ${
          path === openedFiles![currentFileIndex!]?.path && "active"
        }`}
        style={{
          paddingLeft: 6 + level * 16,
        }}
        title={path}
        onClick={async () => {
          const fileIndex = openedFiles!.findIndex(
            (file) => file.path === path!
          );
          if (fileIndex !== -1) {
            setCurrentFileIndex!(fileIndex);
          } else if (path) {
            open(path);
          }
        }}
        onContextMenu={(e) => {
          setMenuPosition({ x: e.pageX, y: e.pageY });
        }}
      >
        <FileIcon name={newName} />
        {isRenaming ? (
          <input
            className="outline-none w-0 grow"
            autoFocus
            value={newName}
            spellCheck={false}
            onClick={(e) => e.stopPropagation()}
            onChange={(e) => setNewName(e.target.value)}
            onKeyDown={async (e) => {
              if (e.key === "Enter") {
                e.currentTarget.blur();
              }
            }}
            onBlur={async (e) => {
              if (path) {
                const newFilePath = await join(
                  folderPath,
                  newName || e.target.value
                );
                if (onCreate) {
                  if (e.target.value) {
                    if (!(await exists(newFilePath))) {
                      await writeTextFile(newFilePath, "");
                      open(newFilePath);
                    } else {
                      alert(t("explorer.nameError"));
                    }
                  }
                  onCreate();
                } else {
                  if (newName && newName !== name) {
                    if (!(await exists(newFilePath))) {
                      renameFile(path, newFilePath);
                      setOpenedFiles!(
                        openedFiles!.map((file) => {
                          if (file.path === path) {
                            return {
                              ...file,
                              path: newFilePath,
                              name: newName,
                            };
                          } else {
                            return file;
                          }
                        })
                      );
                    } else {
                      alert(t("explorer.nameError"));
                    }
                  } else {
                    setNewName(name);
                  }
                  setIsRenaming(false);
                }
              }
            }}
          />
        ) : (
          <span
            className={`whitespace-nowrap overflow-ellipsis overflow-hidden grow text-left ${
              level === 0 && "font-bold"
            }`}
          >
            {name}
          </span>
        )}
      </div>
      {menuPosition && (
        <div
          className="fixed bg-black inset-0 z-40 bg-opacity-30 flex justify-center items-center"
          onClick={() => setMenuPosition(null)}
        >
          <div
            className="flex-col fixed z-40 w-48 menu"
            style={{
              left: menuPosition.x,
              top: menuPosition.y,
            }}
          >
            <button onClick={() => setIsRenaming(true)}>
              <BiRename />
              {t("explorer.rename")}...
            </button>
            <button
              onClick={async () => {
                if (
                  path &&
                  (await confirm(t("explorer.deleteConfirm") || undefined))
                ) {
                  await removeFile(path);
                  setOpenedFiles!(
                    openedFiles!.filter((file) => file.path !== path)
                  );
                }
              }}
            >
              <VscTrash />
              {t("explorer.delete")}
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export default memo(File);
