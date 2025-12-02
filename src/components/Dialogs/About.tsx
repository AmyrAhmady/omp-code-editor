import { Dispatch, SetStateAction } from "react";
import { useTranslation } from "react-i18next";
import { VscClose } from "react-icons/vsc";
import Dialog from "./Dialog";
import { Link, OMPIcon } from "../UI";

export function AboutHeader() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-2">
      <h1 className="display text-3xl flex gap-3 items-center">
        <OMPIcon className="fill-primary w-10" />
        <span>
          <strong>Open Multiplayer</strong> Editor
        </span>
      </h1>
      <h2>{t("description")}</h2>
    </div>
  );
}

export function AboutFooter() {
  const { t } = useTranslation();
  return (
    <div className="flex flex-col gap-1">
      <div>
        © 2024{" "}
        <Link className="display" to="https://github.com/AmyrAhmady/">
          <strong className="display">{t("copyright")}</strong>
        </Link>
      </div>
    </div>
  );
}

interface AboutProps {
  isOpen: boolean;
  setIsOpen: Dispatch<SetStateAction<boolean>>;
}

function About({ isOpen, setIsOpen }: AboutProps) {
  const { t } = useTranslation();

  return (
    <Dialog
      className="flex flex-col gap-6 relative w-[400px]"
      isOpen={isOpen}
      onClose={() => setIsOpen(false)}
    >
      <AboutHeader />
      <div className="flex flex-col gap-1">
        <div>{t("about.projectDescription")}</div>
        <br />
        <div>
          GitHub: <Link>https://github.com/AmyrAhmady/omp-editor</Link>
        </div>
      </div>
      <AboutFooter />
      <button
        className="w-10 h-10 rounded-full text-2xl ml-auto flex items-center justify-center absolute top-6 right-6"
        onClick={() => setIsOpen(false)}
      >
        <VscClose />
      </button>
    </Dialog>
  );
}

export default About;
