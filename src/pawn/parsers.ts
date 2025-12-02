import * as monaco from "monaco-editor";

export interface PawnTokens {
  textDocument: monaco.Uri;
  completion: monaco.languages.CompletionItem;
  definition: monaco.languages.Definition;
  params?: monaco.languages.ParameterInformation[];
}

export interface FindFunctionIdentifierResult {
  identifier: string;
  parameterIndex: number;
}

export let functionTokens: Map<string, PawnTokens> = new Map();
export let definitionTokens: Map<string, PawnTokens> = new Map();
export let wordTokens: Map<string, monaco.languages.CompletionItem[]> =
  new Map();

const parseFunctions = (textModel: monaco.editor.ITextModel) => {
  functionTokens.forEach((value: PawnTokens, key: string) => {
    if (value.textDocument === textModel.uri) {
      functionTokens.delete(key);
    }
  });

  const regex = /^(?:(forward|native|stock)\s+)?(\S+)\((.*?)\)/gm;
  const splitContent = textModel.getLinesContent();
  splitContent.forEach((cont: string, index: number) => {
    var m;
    do {
      m = regex.exec(cont);
      if (m) {
        let doc: string = "";
        let endDoc = -1;
        if (splitContent[index - 1] !== undefined)
          endDoc = splitContent[index - 1].indexOf("*/");
        if (endDoc !== -1) {
          let startDoc = -1;
          let inNum = index;
          while (inNum >= 0) {
            inNum--;
            if (splitContent[inNum] === undefined) continue;
            startDoc = splitContent[inNum].indexOf("/*");
            if (startDoc !== -1) {
              if (inNum === index) {
                doc = splitContent[index];
              } else if (inNum < index) {
                while (inNum < index) {
                  doc += splitContent[inNum] + "\n\n";
                  inNum++;
                }
              }
              break;
            }
          }
        }

        doc = doc.replace("/*", "").replace("*/", "").trim();

        const newSnip: monaco.languages.CompletionItem = {
          label: m[2] + "(" + m[3] + ")",
          kind: monaco.languages.CompletionItemKind.Function,
          insertText: m[2] + "(" + m[3] + ")",
          documentation: doc,
          range: {
            startColumn: 0,
            startLineNumber: 0,
            endColumn: 0,
            endLineNumber: 0,
          },
        };

        const newDef: monaco.languages.Definition = {
          uri: textModel.uri,
          range: {
            startLineNumber: index + 1,
            startColumn: m.input.indexOf(m[2]) + 1,
            endLineNumber: index + 1,
            endColumn: m.input.indexOf(m[2]) + m[2].length,
          },
        };

        let params: monaco.languages.ParameterInformation[] = [];
        if (m[3].trim().length > 0) {
          params = m[3].split(",").map((value) => ({ label: value.trim() }));
        } else {
          params = [];
        }

        const pwnFun: PawnTokens = {
          textDocument: textModel.uri,
          definition: newDef,
          completion: newSnip,
          params,
        };

        const indexPos = m[2].indexOf(":");
        if (indexPos !== -1) {
          const resOut = /:(.*)/gm.exec(m[2]);
          if (resOut) m[2] = resOut[1];
        }
        const findSnip = functionTokens.get(m[2]);
        if (findSnip === undefined) functionTokens.set(m[2], pwnFun);
      }
    } while (m);
  });
};

const parseDefinitions = (textModel: monaco.editor.ITextModel) => {
  definitionTokens.forEach((value: PawnTokens, key: string) => {
    if (value.textDocument === textModel.uri) {
      definitionTokens.delete(key);
    }
  });

  const regexDefine = /^#define\s+([A-Za-z_]*?)($|\s)/gm;
  const splitContent = textModel.getLinesContent();
  splitContent.forEach((cont: string, index: number) => {
    var m;
    do {
      m = regexDefine.exec(cont);
      if (m) {
        const newSnip: monaco.languages.CompletionItem = {
          label: m[1],
          kind: monaco.languages.CompletionItemKind.Text,
          insertText: m[1],
          range: {
            startColumn: 0,
            startLineNumber: 0,
            endColumn: 0,
            endLineNumber: 0,
          },
        };

        const newDef: monaco.languages.Definition = {
          uri: textModel.uri,
          range: {
            startLineNumber: index + 1,
            startColumn: m.input.indexOf(m[1]),
            endLineNumber: index + 1,
            endColumn: m.input.indexOf(m[1]) + m[1].length,
          },
        };

        const pwnDef: PawnTokens = {
          textDocument: textModel.uri,
          completion: newSnip,
          definition: newDef,
        };

        const findSnip = definitionTokens.get(m[1]);
        if (findSnip === undefined) {
          definitionTokens.set(m[1], pwnDef);
        }
      }
    } while (m);
  });
};
export const parseFile = (textModel: monaco.editor.ITextModel) => {
  parseDefinitions(textModel);
  parseFunctions(textModel);
};
