import * as monaco from "monaco-editor";
import { stddefs } from "../data/snippets/stddefs";
import { stdfuncs } from "../data/snippets/stdfuncs";

export function createCompletionProvider(): monaco.languages.CompletionItemProvider {
  return {
    provideCompletionItems: (model, position) => {
      const word = model.getWordUntilPosition(position);

      const range = {
        startLineNumber: position.lineNumber,
        endLineNumber: position.lineNumber,
        startColumn: word.startColumn,
        endColumn: word.endColumn,
      };

      const stdFunctions = Object.entries(stdfuncs).map(([_, value]: [string, any]) => {
        return {
          label: value.prefix,
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: value.body,
          detail: value.description,
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range,
        };
      });

      const stdDefinitions = Object.entries(stddefs).map(([_, value]: [string, any]) => {
        return {
          label: value.prefix,
          kind: monaco.languages.CompletionItemKind.Text,
          insertText: value.body,
          detail: value.description,
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range,
        };
      });

      const suggestions: monaco.languages.CompletionItem[] = [
        ...stdFunctions,
        ...stdDefinitions,
        {
          label: "simpleText",
          kind: monaco.languages.CompletionItemKind.Text,
          insertText: "simpleText",
          range: range,
        },
        {
          label: "testing",
          kind: monaco.languages.CompletionItemKind.Keyword,
          insertText: "testing(${1:condition})",
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          range: range,
        },
        {
          label: "ifelse",
          kind: monaco.languages.CompletionItemKind.Snippet,
          insertText: [
            "if (${1:condition}) {",
            "\t$0",
            "} else {",
            "\t",
            "}",
          ].join("\n"),
          insertTextRules:
            monaco.languages.CompletionItemInsertTextRule.InsertAsSnippet,
          documentation: "If-Else Statement",
          range: range,
        },
      ];
      return { suggestions: suggestions };
    },
  };
}
