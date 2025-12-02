import { useState, useEffect } from "react";
import { open } from "@tauri-apps/api/dialog";
import Dialog from "./Dialog";
import { CompilerFlags, DEFAULT_PAWN_FLAGS } from "../../types/compiler.types";
import { STORAGE_KEYS } from "../../constants";
import { os } from "@tauri-apps/api";

interface CompilerSettingsProps {
  isOpen: boolean;
  setIsOpen: (open: boolean) => void;
}

function CompilerSettings({ isOpen, setIsOpen }: CompilerSettingsProps) {
  const [flags, setFlags] = useState<CompilerFlags>(DEFAULT_PAWN_FLAGS);
  const [osPlatform, setOsPlatform] = useState<string>("");

  useEffect(() => {
    os.platform().then(setOsPlatform);
  }, []);

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEYS.COMPILER_FLAGS);
    if (stored) {
      try {
        setFlags({ ...DEFAULT_PAWN_FLAGS, ...JSON.parse(stored) });
      } catch (e) {
        setFlags(DEFAULT_PAWN_FLAGS);
      }
    }
  }, [isOpen]);

  const handleSave = () => {
    localStorage.setItem(STORAGE_KEYS.COMPILER_FLAGS, JSON.stringify(flags));
    setIsOpen(false);
  };

  const handleReset = () => {
    setFlags(DEFAULT_PAWN_FLAGS);
  };

  const handleBrowseCompiler = async () => {
    try {
      const selected = await open({
        filters: [
          {
            name: "Pawn Compiler",
            extensions: osPlatform === "win32" ? ["exe"] : ["*"],
          },
        ],
      });
      if (typeof selected === "string") {
        setFlags({ ...flags, compilerPath: selected });
      }
    } catch (error) {
      console.error("Failed to browse for compiler:", error);
    }
  };

  return (
    <Dialog isOpen={isOpen} onClose={() => setIsOpen(false)}>
      <div className="flex flex-col gap-4 p-6 w-[600px] max-h-[80vh] overflow-y-auto">
        <h2 className="text-xl font-bold">Compiler Settings</h2>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="font-semibold">Compiler Path</label>
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 px-3 py-1 bg-surface border border-outline rounded"
                placeholder={osPlatform === "win32" ? "pawncc.exe" : "pawncc"}
                value={flags.compilerPath || ""}
                onChange={(e) =>
                  setFlags({ ...flags, compilerPath: e.target.value })
                }
              />
              <button
                className="px-4 py-1 bg-surface border border-outline rounded hover:bg-surface2"
                onClick={handleBrowseCompiler}
              >
                Browse
              </button>
            </div>
          </div>

          <div className="border-t border-outline pt-3 mt-2"></div>

          <div className="flex items-center justify-between">
            <label className="flex-1">Optimization Level (-O)</label>
            <select
              className="px-3 py-1 bg-surface border border-outline rounded"
              value={flags.optimizationLevel || 2}
              onChange={(e) =>
                setFlags({
                  ...flags,
                  optimizationLevel: parseInt(e.target.value),
                })
              }
            >
              <option value="0">0 - No optimization</option>
              <option value="1">1 - JIT-friendly</option>
              <option value="2">2 - Full optimization</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex-1">Debug Level (-d)</label>
            <select
              className="px-3 py-1 bg-surface border border-outline rounded"
              value={flags.debugLevel || 2}
              onChange={(e) =>
                setFlags({ ...flags, debugLevel: parseInt(e.target.value) })
              }
            >
              <option value="0">0 - No debug info</option>
              <option value="1">1 - Minimal debug info</option>
              <option value="2">2 - Full debug info</option>
              <option value="3">3 - Full + line info</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex-1">Tab Size (-t)</label>
            <input
              type="number"
              className="w-20 px-3 py-1 bg-surface border border-outline rounded"
              value={flags.tabsize || 4}
              onChange={(e) =>
                setFlags({ ...flags, tabsize: parseInt(e.target.value) })
              }
              min="1"
              max="16"
            />
          </div>

          <div className="flex items-center justify-between">
            <label className="flex-1">Verbosity Level (-v)</label>
            <select
              className="px-3 py-1 bg-surface border border-outline rounded"
              value={flags.verbosityLevel || 1}
              onChange={(e) =>
                setFlags({ ...flags, verbosityLevel: parseInt(e.target.value) })
              }
            >
              <option value="0">0 - Quiet</option>
              <option value="1">1 - Normal</option>
              <option value="2">2 - Verbose</option>
            </select>
          </div>

          <div className="flex items-center justify-between">
            <label className="flex-1">Stack Size (-S)</label>
            <input
              type="number"
              className="w-32 px-3 py-1 bg-surface border border-outline rounded"
              value={flags.stackSize || ""}
              placeholder="Default"
              onChange={(e) =>
                setFlags({
                  ...flags,
                  stackSize: e.target.value
                    ? parseInt(e.target.value)
                    : undefined,
                })
              }
              min="512"
            />
          </div>

          <div className="border-t border-outline pt-3 mt-2">
            <h3 className="font-semibold mb-2">Code Generation</h3>

            <label className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                checked={flags.compactEncoding || false}
                onChange={(e) =>
                  setFlags({ ...flags, compactEncoding: e.target.checked })
                }
              />
              <span>Compact Encoding (-c8)</span>
            </label>

            <label className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                checked={flags.caseSensitive || false}
                onChange={(e) =>
                  setFlags({ ...flags, caseSensitive: e.target.checked })
                }
              />
              <span>Case Sensitive (-C+)</span>
            </label>

            <label className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                checked={flags.requireSemicolons || false}
                onChange={(e) =>
                  setFlags({ ...flags, requireSemicolons: e.target.checked })
                }
              />
              <span>Require Semicolons (-;+)</span>
            </label>

            <label className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                checked={flags.outputAssembly || false}
                onChange={(e) =>
                  setFlags({ ...flags, outputAssembly: e.target.checked })
                }
              />
              <span>Output Assembly (-a)</span>
            </label>
          </div>

          <div className="border-t border-outline pt-3 mt-2">
            <h3 className="font-semibold mb-2">Warnings & Errors</h3>

            <label className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                checked={flags.disableWarnings || false}
                onChange={(e) =>
                  setFlags({ ...flags, disableWarnings: e.target.checked })
                }
              />
              <span>Disable Warnings (-w-)</span>
            </label>

            <label className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                checked={flags.warningsAsErrors || false}
                onChange={(e) =>
                  setFlags({ ...flags, warningsAsErrors: e.target.checked })
                }
              />
              <span>Warnings as Errors (-E)</span>
            </label>

            <label className="flex items-center gap-2 py-1">
              <input
                type="checkbox"
                checked={flags.deprecatedWarning !== false}
                onChange={(e) =>
                  setFlags({ ...flags, deprecatedWarning: e.target.checked })
                }
              />
              <span>Deprecated Warnings (-Z+)</span>
            </label>
          </div>

          <div className="border-t border-outline pt-3 mt-2">
            <label className="flex flex-col gap-1">
              <span className="font-semibold">Custom Flags</span>
              <input
                type="text"
                className="px-3 py-1 bg-surface border border-outline rounded"
                placeholder="-Ddefine=value -w234"
                value={flags.customFlags?.join(" ") || ""}
                onChange={(e) =>
                  setFlags({
                    ...flags,
                    customFlags: e.target.value.trim()
                      ? e.target.value.trim().split(/\s+/)
                      : [],
                  })
                }
              />
            </label>
          </div>
        </div>

        <div className="flex gap-2 justify-end mt-4 pt-4 border-t border-outline">
          <button
            className="px-4 py-2 rounded bg-surface hover:bg-surface2"
            onClick={handleReset}
          >
            Reset to Defaults
          </button>
          <button
            className="px-4 py-2 rounded bg-surface hover:bg-surface2"
            onClick={() => setIsOpen(false)}
          >
            Cancel
          </button>
          <button
            className="px-4 py-2 rounded bg-primary text-on-primary hover:opacity-90"
            onClick={handleSave}
          >
            Save
          </button>
        </div>
      </div>
    </Dialog>
  );
}

export default CompilerSettings;
