import { memo, useCallback } from "react";
import Editor from "@monaco-editor/react";
import type monaco from "monaco-editor";
import { parseFile } from "../../pawn/parsers";
import { debounce } from "../../utils/debounce";
import { File } from "../../types/file.types";

interface EditorPanelProps {
  file: File;
  darkTheme?: boolean;
  loading: string;
  onCursorPositionChange: (position: monaco.Position) => void;
  editorRef: React.MutableRefObject<monaco.editor.IStandaloneCodeEditor | null>;
}

export const EditorPanel = memo(function EditorPanel({
  file,
  darkTheme,
  loading,
  onCursorPositionChange,
  editorRef,
}: EditorPanelProps) {
  const handleMount = useCallback((editor: monaco.editor.IStandaloneCodeEditor) => {
    const model = editor.getModel();
    if (model) {
      parseFile(model);
    }

    const debouncedParseFile = debounce(parseFile, 300);

    editor.onDidChangeModelContent((_) => {
      const model = editor.getModel();
      if (model) {
        debouncedParseFile(model);
      }
    });

    editor.onDidChangeCursorPosition((e) =>
      onCursorPositionChange(e.position)
    );

    editorRef.current = editor;
  }, [onCursorPositionChange, editorRef]);

  return (
    <Editor
      path={`file:///${file.path}`}
      defaultLanguage={"pawn"}
      options={{
        inlineSuggest: {
          enabled: true,
          showToolbar: "onHover",
          mode: "subword",
          suppressSuggestions: false,
        },
      }}
      defaultValue={file.value}
      theme={darkTheme ? "vs-dark" : "vs"}
      loading={loading}
      onMount={handleMount}
    />
  );
});
