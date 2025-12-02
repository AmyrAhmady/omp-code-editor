import { open } from "@tauri-apps/api/dialog";
import { createDir, exists, writeTextFile } from "@tauri-apps/api/fs";
import { documentDir, join } from "@tauri-apps/api/path";
import { Dispatch, SetStateAction, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { VscFolderOpened } from "react-icons/vsc";
import { Button, RadioButton } from "../UI";
import Dialog from "./Dialog";
import gamemodeBoilerplate from "../../templates/gamemode.pwn?raw";
import filterscriptBoilterplate from "../../templates/filterscript.pwn?raw";

type NewFileTypeId = "gamemode" | "filterscript" | "blank";

interface NewFileType {
  id: NewFileTypeId;
  name: string;
}

const newFileTypes: NewFileType[] = [
  {
    id: "gamemode",
    name: "Gamemode Boilerplate",
  },
  {
    id: "filterscript",
    name: "Filterscript Boilerplate",
  },
  {
    id: "blank",
    name: "Bank Script",
  },
];

const helloWorld = {
  gamemode: gamemodeBoilerplate,
  filterscript: filterscriptBoilterplate,
  blank: "",
};

interface NewProjectProps {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
  onCreate: (location: string) => void;
}

interface Configuration {
  name: string;
  version: string;
  fileType: NewFileTypeId;
  mainProgram: string;
}

function NewProject({ isOpen, setIsOpen, onCreate }: NewProjectProps) {
  const { t } = useTranslation();

  const [configuration, setConfiguration] = useState<Configuration>({
    name: "gamemode-1",
    version: "0.1.0",
    fileType: "gamemode",
    mainProgram: "./main.pwn",
  });
  const [location, setLocation] = useState<string>("");

  useEffect(() => {
    if (isOpen) {
      const initializeProject = async () => {
        const docDir = await documentDir();
        const ompEditorPath = await join(docDir, "omp-editor");
        setLocation(ompEditorPath);
        let projectNumber = 1;
        while (true) {
          const projectName = `project-${projectNumber}`;
          const projectPath = await join(ompEditorPath, projectName);
          if (await exists(projectPath)) {
            projectNumber++;
          } else {
            setConfiguration({
              ...configuration,
              name: projectName,
            });
            break;
          }
        }
      };
      initializeProject();
    }
  }, [isOpen]);

  return (
    <Dialog
      className="w-[512px]"
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
    >
      <h1 className="text-xl">{t("newProject.title")}</h1>
      <form
        className="flex flex-col"
        onSubmit={async (e) => {
          e.preventDefault();
          const projectPath = await join(location, configuration.name);
          if (!(await exists(projectPath))) {
            await createDir(await join(projectPath, "build"), {
              recursive: true,
            });
            await writeTextFile(
              await join(projectPath, "omp-editor.json"),
              JSON.stringify(configuration, null, 2)
            );
            const mainProgramPath = await join(
              projectPath,
              `${configuration.mainProgram}`
            );

            await writeTextFile(
              mainProgramPath,
              helloWorld[configuration.fileType]
            );

            onCreate(projectPath);
            setIsOpen(false);
          } else {
            alert(t("newProject.nameError"));
          }
        }}
      >
        <div className="flex flex-col divide-y divide-outline">
          <div className="flex flex-col gap-4 py-4">
            <div className="flex items-center">
              <span className="w-32">{t("name")}</span>
              <input
                type="text"
                value={configuration.name}
                onChange={(e) =>
                  setConfiguration({ ...configuration, name: e.target.value })
                }
                required
                autoFocus
                onFocus={(e) => e.target.select()}
              />
            </div>
            <div className="flex items-center">
              <span className="w-32">{t("newProject.location")}</span>
              <span className="grow flex relative">
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  required
                />
                <button
                  className="w-8 h-8 flex justify-center absolute right-0"
                  type="button"
                  onClick={async () => {
                    const path = await open({
                      defaultPath: location,
                      directory: true,
                    });
                    if (typeof path === "string") {
                      setLocation(path);
                    }
                  }}
                >
                  <VscFolderOpened />
                </button>
              </span>
            </div>
            <div className="flex">
              <span className="w-32">{t("newProject.fileType")}</span>
              {newFileTypes.map((fileType) => (
                <RadioButton
                  key={fileType.id}
                  name="fileType"
                  checked={fileType.id === configuration.fileType}
                  onChange={(_) =>
                    setConfiguration({
                      ...configuration,
                      fileType: fileType.id,
                    })
                  }
                >
                  {fileType.name}
                </RadioButton>
              ))}
            </div>
            <div className="flex items-center">
              <span className="w-32">{t("newProject.mainProgram")}</span>
              <input
                type="text"
                value={configuration.mainProgram}
                onChange={(e) =>
                  setConfiguration({
                    ...configuration,
                    mainProgram: e.target.value,
                  })
                }
                required
              />
            </div>
          </div>
        </div>
        <div className="flex gap-4 justify-end">
          <Button>{t("create")}</Button>
          <Button type="reset" variant="tonal" onClick={() => setIsOpen(false)}>
            {t("cancel")}
          </Button>
        </div>
      </form>
    </Dialog>
  );
}

export default NewProject;
