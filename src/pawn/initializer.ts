import * as monaco from "monaco-editor";
import * as cpp from "./config";
import {
  createCompletionProvider,
  createDefinitionProvider,
  createHoverProvider,
} from "./providers";

export const initializePawn = () => {
  monaco.languages.register({
    id: "pawn",
    extensions: [".pwn", ".p", ".inc", ".pawn"],
    aliases: ["Pawn", "pawn", "Pwn", "Pawn Lang", "Pawn Language"],
  });

  monaco.languages.registerTokensProviderFactory("pawn", {
    create: () => cpp.language,
  });

  monaco.languages.onLanguageEncountered("pawn", () => {
    monaco.languages.setLanguageConfiguration("pawn", cpp.conf);
  });

  monaco.languages.registerCompletionItemProvider("pawn", createCompletionProvider());
  monaco.languages.registerDefinitionProvider("pawn", createDefinitionProvider());
  monaco.languages.registerHoverProvider("pawn", createHoverProvider());
};
