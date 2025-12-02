import * as monaco from "monaco-editor";
import { findIdentifierAtCursor } from "../../utils/helpers";
import { functionTokens } from "../parsers";

export function createDefinitionProvider(): monaco.languages.DefinitionProvider {
  return {
    provideDefinition: (model, position, _) => {
      const result = findIdentifierAtCursor(
        model.getLineContent(position.lineNumber),
        position.column
      );

      const snip = functionTokens.get(result.identifier);
      if (snip === undefined) return;
      return snip.definition;
    },
  };
}
