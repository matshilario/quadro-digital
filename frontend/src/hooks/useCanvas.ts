'use client';

import { useEffect, useRef, useCallback } from 'react';
import type * as fabric from 'fabric';
import { useHistoryStore } from '@/stores/useHistoryStore';

export function useCanvas(containerRef: React.RefObject<HTMLDivElement | null>) {
  const canvasRef = useRef<fabric.Canvas | null>(null);
  const canvasElRef = useRef<HTMLCanvasElement | null>(null);
  const historyTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  const saveToHistory = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (historyTimeout.current) clearTimeout(historyTimeout.current);
    historyTimeout.current = setTimeout(() => {
      const json = JSON.stringify(canvas.toJSON());
      useHistoryStore.getState().pushState(json);
    }, 300);
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const canvasEl = document.createElement('canvas');
    canvasElRef.current = canvasEl;
    container.appendChild(canvasEl);

    const init = async () => {
      const { initCanvas } = await import('@/lib/fabric/initCanvas');
      const width = container.clientWidth;
      const height = container.clientHeight;

      const canvas = initCanvas(canvasEl, width, height);
      canvasRef.current = canvas;

      // Save initial empty state
      const json = JSON.stringify(canvas.toJSON());
      useHistoryStore.getState().pushState(json);

      // Canvas event listeners for history
      canvas.on('object:added', saveToHistory);
      canvas.on('object:modified', saveToHistory);
      canvas.on('object:removed', saveToHistory);

      // Handle resize
      const resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          const { width: w, height: h } = entry.contentRect;
          if (w > 0 && h > 0) {
            canvas.setDimensions({ width: w, height: h });
            canvas.requestRenderAll();
          }
        }
      });
      resizeObserver.observe(container);

      return () => {
        resizeObserver.disconnect();
      };
    };

    let cleanupResize: (() => void) | undefined;
    init().then((cleanup) => {
      cleanupResize = cleanup;
    });

    return () => {
      if (historyTimeout.current) clearTimeout(historyTimeout.current);
      cleanupResize?.();
      if (canvasRef.current) {
        canvasRef.current.dispose();
        canvasRef.current = null;
      }
      if (canvasElRef.current && container.contains(canvasElRef.current)) {
        container.removeChild(canvasElRef.current);
      }
    };
  }, [containerRef, saveToHistory]);

  return canvasRef;
}
