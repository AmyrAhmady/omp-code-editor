import { fileService } from "./fileService";
import { documentDir } from "@tauri-apps/api/path";

export interface ProjectConfig {
  name: string;
  version: string;
  fileType: string;
  mainProgram: string;
  language?: string;
}

export const projectService = {
  async createProject(
    location: string,
    config: ProjectConfig,
    templateContent: string
  ): Promise<string> {
    const projectPath = await fileService.joinPaths(location, config.name);

    if (await fileService.fileExists(projectPath)) {
      throw new Error("Project already exists");
    }

    await fileService.createDirectory(
      await fileService.joinPaths(projectPath, "build"),
      true
    );

    await fileService.writeFile(
      await fileService.joinPaths(projectPath, "omp-editor.json"),
      JSON.stringify(config, null, 2)
    );

    const mainProgramPath = await fileService.joinPaths(
      projectPath,
      config.mainProgram
    );

    await fileService.writeFile(mainProgramPath, templateContent);

    return projectPath;
  },

  async loadProjectConfig(projectPath: string): Promise<ProjectConfig | null> {
    const configPath = await fileService.joinPaths(
      projectPath,
      "omp-editor.json"
    );

    if (!(await fileService.fileExists(configPath))) {
      return null;
    }

    const contents = await fileService.readFile(configPath);
    return JSON.parse(contents);
  },

  async getDefaultProjectLocation(): Promise<string> {
    const docDir = await documentDir();
    return await fileService.joinPaths(docDir, "omp-editor");
  },

  async findAvailableProjectName(
    location: string,
    baseName = "project"
  ): Promise<string> {
    let projectNumber = 1;
    while (true) {
      const projectName = `${baseName}-${projectNumber}`;
      const projectPath = await fileService.joinPaths(location, projectName);
      if (!(await fileService.fileExists(projectPath))) {
        return projectName;
      }
      projectNumber++;
    }
  },
};
