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
      useHistoryStore.getState().setRestoring(true);
      canvas.loadFromJSON(JSON.parse(state)).then(() => {
        canvas.requestRenderAll();
        useHistoryStore.getState().setRestoring(false);
      });
    }
  }, [canvasRef]);

  const redo = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const state = useHistoryStore.getState().redo();
    if (state) {
      useHistoryStore.getState().setRestoring(true);
      canvas.loadFromJSON(JSON.parse(state)).then(() => {
        canvas.requestRenderAll();
        useHistoryStore.getState().setRestoring(false);
      });
    }
  }, [canvasRef]);

  return { undo, redo };
}
