import { Dispatch, SetStateAction } from "react";
import { About, NewProject, CompilerSettings } from "./index";
import { Splash } from "../Layout";

interface DialogManagerProps {
  isSplashOpen: boolean;
  setIsSplashOpen: Dispatch<SetStateAction<boolean>>;
  isNewProjectOpen: boolean;
  setIsNewProjectOpen: Dispatch<SetStateAction<boolean>>;
  isAboutOpen: boolean;
  setIsAboutOpen: Dispatch<SetStateAction<boolean>>;
  isCompilerSettingsOpen: boolean;
  setIsCompilerSettingsOpen: Dispatch<SetStateAction<boolean>>;
  onNewProjectCreate: (location: string) => Promise<void>;
}

export function DialogManager({
  isSplashOpen,
  setIsSplashOpen,
  isNewProjectOpen,
  setIsNewProjectOpen,
  isAboutOpen,
  setIsAboutOpen,
  isCompilerSettingsOpen,
  setIsCompilerSettingsOpen,
  onNewProjectCreate,
}: DialogManagerProps) {
  return (
    <>
      <Splash isOpen={isSplashOpen} setOpen={setIsSplashOpen} />
      <NewProject
        isOpen={isNewProjectOpen}
        setIsOpen={setIsNewProjectOpen}
        onCreate={onNewProjectCreate}
      />
      <About isOpen={isAboutOpen} setIsOpen={setIsAboutOpen} />
      <CompilerSettings isOpen={isCompilerSettingsOpen} setIsOpen={setIsCompilerSettingsOpen} />
    </>
  );
}
