import { ReactNode, useCallback } from "react";
import { Allotment, LayoutPriority } from "allotment";
import { VscClose } from "react-icons/vsc";
import { STORAGE_KEYS, LAYOUT_SIZES } from "../../constants";

interface MainLayoutProps {
  sidebar: ReactNode;
  editor: ReactNode;
  logOpen: boolean;
  setLogOpen: (open: boolean) => void;
  logRef: React.MutableRefObject<HTMLTextAreaElement | null>;
  dialogs: ReactNode;
  statusBar: ReactNode;
}

export function MainLayout({
  sidebar,
  editor,
  logOpen,
  setLogOpen,
  logRef,
  dialogs,
  statusBar,
}: MainLayoutProps) {
  const handleSidebarResize = useCallback((sizes: number[]) => {
    if (sizes[0]) {
      localStorage.setItem(STORAGE_KEYS.SIDEBAR_WIDTH, sizes[0].toString());
    }
  }, []);

  return (
    <>
      <div className="grow relative">
        <Allotment
          proportionalLayout={false}
          separator={false}
          onChange={handleSidebarResize}
        >
          <Allotment.Pane
            preferredSize={parseInt(localStorage.getItem(STORAGE_KEYS.SIDEBAR_WIDTH) || String(LAYOUT_SIZES.SIDEBAR_DEFAULT))}
            priority={LayoutPriority.Low}
          >
            {sidebar}
          </Allotment.Pane>
          <Allotment proportionalLayout={false} vertical>
            {editor}
            <Allotment.Pane
              preferredSize={LAYOUT_SIZES.LOG_PANEL_DEFAULT}
              priority={LayoutPriority.Low}
              visible={logOpen}
            >
              <div className="flex flex-col h-full bg-surface">
                <header>
                  Log
                  <button
                    className="w-6 h-6 rounded-full flex justify-center text-xl -mr-2"
                    onClick={() => setLogOpen(false)}
                  >
                    <VscClose />
                  </button>
                </header>
                <textarea
                  readOnly
                  spellCheck="false"
                  className="bg-transparent outline-none grow font-mono resize-none px-6"
                  ref={logRef}
                />
              </div>
            </Allotment.Pane>
          </Allotment>
        </Allotment>
        {dialogs}
      </div>
      {statusBar}
    </>
  );
}
