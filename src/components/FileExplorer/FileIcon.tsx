import { VscFile, VscFileBinary, VscFileCode } from "react-icons/vsc";
import { OMPIcon } from "../UI";

function FileIcon({ name }: { name?: string }) {
  return (
    <span className="text-primary">
      {name?.endsWith(".c") ? (
        <VscFileCode />
      ) : name?.endsWith(".exe") ? (
        <VscFileBinary />
      ) : name === "omp-editor.json" ? (
        <OMPIcon className="fill-primary w-4" />
      ) : (
        <VscFile />
      )}
    </span>
  );
}

export default FileIcon;
