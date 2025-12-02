import { useState, useCallback } from "react";
import { invoke } from "@tauri-apps/api/tauri";
import { STORAGE_KEYS, ZOOM_FACTOR_BASE } from "../constants";

export function useEditorZoom() {
  const [zoomLevel, setZoomLevel] = useState<number>(
    parseInt(localStorage.getItem(STORAGE_KEYS.ZOOM) || "0")
  );

  const updateZoom = useCallback((newZoomLevel: number): number => {
    localStorage.setItem(STORAGE_KEYS.ZOOM, newZoomLevel.toString());
    const zoomFactor = Math.pow(ZOOM_FACTOR_BASE, newZoomLevel);
    invoke("zoom", { factor: zoomFactor }).catch((error) => {
      console.error("Failed to set zoom:", error);
    });
    setZoomLevel(newZoomLevel);
    return zoomFactor;
  }, []);

  const zoomIn = useCallback(() => {
    if (zoomLevel < 3) {
      return updateZoom(zoomLevel + 1);
    }
    return Math.pow(ZOOM_FACTOR_BASE, zoomLevel);
  }, [zoomLevel, updateZoom]);

  const zoomOut = useCallback(() => {
    if (zoomLevel > -3) {
      return updateZoom(zoomLevel - 1);
    }
    return Math.pow(ZOOM_FACTOR_BASE, zoomLevel);
  }, [zoomLevel, updateZoom]);

  const resetZoom = useCallback(() => {
    return updateZoom(0);
  }, [updateZoom]);

  return {
    zoomLevel,
    zoomIn,
    zoomOut,
    resetZoom,
    updateZoom,
  };
}
