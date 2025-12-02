import {
  readTextFile,
  writeTextFile,
  removeFile,
  renameFile,
  exists,
  readDir,
  createDir,
  FileEntry,
} from "@tauri-apps/api/fs";
import { basename, extname, join } from "@tauri-apps/api/path";
import { File } from "../types/file.types";

export const fileService = {
  async readFile(path: string): Promise<string> {
    return await readTextFile(path);
  },

  async writeFile(path: string, content: string): Promise<void> {
    await writeTextFile(path, content);
  },

  async deleteFile(path: string): Promise<void> {
    await removeFile(path);
  },

  async renameFile(oldPath: string, newPath: string): Promise<void> {
    await renameFile(oldPath, newPath);
  },

  async fileExists(path: string): Promise<boolean> {
    return await exists(path);
  },

  async readDirectory(path: string): Promise<FileEntry[]> {
    return await readDir(path);
  },

  async createDirectory(path: string, recursive = false): Promise<void> {
    await createDir(path, { recursive });
  },

  async openFile(path: string): Promise<File> {
    const value = await readTextFile(path);
    const name = await basename(path);
    const language = await extname(path);

    return {
      path,
      name,
      language,
      value,
    };
  },

  async getBasename(path: string, ext?: string): Promise<string> {
    return await basename(path, ext);
  },

  async getExtension(path: string): Promise<string> {
    return await extname(path);
  },

  async joinPaths(...paths: string[]): Promise<string> {
    let result = paths[0];
    for (let i = 1; i < paths.length; i++) {
      result = await join(result, paths[i]);
    }
    return result;
  },
};
