import * as monaco from "monaco-editor";
import { findIdentifierAtCursor } from "../../utils/helpers";
import { functionTokens } from "../parsers";
import { stddefs } from "../data/snippets/stddefs";
import { stdfuncs } from "../data/snippets/stdfuncs";

export function createHoverProvider(): monaco.languages.HoverProvider {
  return {
    provideHover: (model, position) => {
      const result = findIdentifierAtCursor(
        model.getLineContent(position.lineNumber),
        position.column
      );

      const snip = functionTokens.get(result.identifier);

      let label = result.identifier;
      let doc = "";

      if (snip === undefined) {
        const func: any = stdfuncs[result.identifier as keyof typeof stdfuncs];
        if (func) {
          if (func.label) {
            label = func.label;
          }

          if (func.description) {
            doc = func.description;
          }
        }

        const def: any = stddefs[result.identifier as keyof typeof stddefs];
        if (def) {
          if (def.label) {
            label = def.label;
          }

          if (def.description) {
            doc = def.description;
          }
        }

        return {
          contents: [
            { value: label },
            {
              value: doc,
            },
          ],
        };
      }

      if (snip.completion.label !== undefined) {
        label = `${snip.completion.label}`;
      }

      if (snip.completion.documentation !== undefined) {
        doc = `${snip.completion.documentation}`;
      }

      return {
        contents: [
          { value: label },
          {
            value: doc,
          },
        ],
      };
    },
  };
}
