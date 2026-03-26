'use client';

import { useCallback } from 'react';
import type * as fabric from 'fabric';
import { useHistoryStore } from '@/stores/useHistoryStore';

export function useHistory(canvasRef: React.RefObject<fabric.Canvas | null>) {
  const undo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const state = useHistoryStore.getState().undo();
    if (state) {
      canvas.loadFromJSON(JSON.parse(state)).then(() => {
        canvas.requestRenderAll();
      });
    }
  }, [canvasRef]);

  const redo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const state = useHistoryStore.getState().redo();
    if (state) {
      canvas.loadFromJSON(JSON.parse(state)).then(() => {
        canvas.requestRenderAll();
      });
    }
  }, [canvasRef]);

  return { undo, redo };
}
