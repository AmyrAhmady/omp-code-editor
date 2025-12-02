import { useState, useRef, useEffect } from "react";
import { ICommand } from "../../types/app.types";

interface MenuButtonProps {
  command: ICommand;
}

export function MenuButton({ command }: MenuButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
      return () => document.removeEventListener("mousedown", handleClickOutside);
    }
  }, [isOpen]);

  if (!command.submenu) {
    return (
      <button
        onClick={command.action}
        disabled={command.disabled}
        title={command.shortcut?.replace("CommandOrControl", "Ctrl")}
        className="px-3"
      >
        {command.title}
      </button>
    );
  }

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={command.disabled}
        className="px-3"
      >
        {command.title}
      </button>
      {isOpen && (
        <div className="absolute top-full left-0 mt-1 bg-surface1 border border-outline rounded shadow-lg min-w-[160px] z-50">
          {command.submenu.map((item, index) => (
            <button
              key={index}
              onClick={() => {
                item.action?.();
                setIsOpen(false);
              }}
              disabled={item.disabled}
              title={item.shortcut?.replace("CommandOrControl", "Ctrl")}
              className="w-full text-left px-4 py-2 hover:bg-surface2 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-between"
            >
              <span>{item.title}</span>
              {item.shortcut && (
                <span className="text-xs text-on-surface-variant ml-4">
                  {item.shortcut.replace("CommandOrControl", "Ctrl")}
                </span>
              )}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
