'use client';

import { useEffect } from 'react';
import { useToolStore } from '@/stores/useToolStore';
import { useUIStore } from '@/stores/useUIStore';
import { TOOL_SHORTCUTS } from '@/lib/shortcuts';
import type * as fabric from 'fabric';

interface UseKeyboardShortcutsOptions {
  canvasRef: React.RefObject<fabric.Canvas | null>;
  onUndo: () => void;
  onRedo: () => void;
  onSave?: () => void;
}

export function useKeyboardShortcuts({ canvasRef, onUndo, onRedo, onSave }: UseKeyboardShortcutsOptions) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const isInput = target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' ||
        target.getAttribute('contenteditable') === 'true' ||
        target.closest('.upper-canvas');

      // Check if a text object is being edited on canvas
      const canvas = canvasRef.current;
      const activeObj = canvas?.getActiveObject();
      const isEditingText = activeObj && 'isEditing' in activeObj && (activeObj as any).isEditing;

      // Allow ctrl shortcuts even when editing
      if (e.ctrlKey || e.metaKey) {
        if (e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          onUndo();
          return;
        }
        if ((e.key === 'z' && e.shiftKey) || e.key === 'y') {
          e.preventDefault();
          onRedo();
          return;
        }
        if (e.key === 's') {
          e.preventDefault();
          onSave?.();
          return;
        }
        if (e.key === 'a' && canvas) {
          e.preventDefault();
          const objs = canvas.getObjects();
          if (objs.length > 0) {
            const sel = new (require('fabric').ActiveSelection)(objs, { canvas });
            canvas.setActiveObject(sel);
            canvas.requestRenderAll();
          }
          return;
        }
      }

      // Don't trigger tool shortcuts when typing
      if (isInput || isEditingText) return;

      // Delete selected objects
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if (canvas) {
          const active = canvas.getActiveObjects();
          if (active.length > 0) {
            active.forEach((obj) => canvas.remove(obj));
            canvas.discardActiveObject();
            canvas.requestRenderAll();
          }
        }
        return;
      }

      // Tool shortcuts
      const tool = TOOL_SHORTCUTS[e.key.toLowerCase()];
      if (tool) {
        useToolStore.getState().setTool(tool);
        return;
      }

      // Brush size shortcuts
      if (e.key === '[') {
        const store = useToolStore.getState();
        store.setStrokeWidth(Math.max(1, store.strokeWidth - 1));
        return;
      }
      if (e.key === ']') {
        const store = useToolStore.getState();
        store.setStrokeWidth(Math.min(50, store.strokeWidth + 1));
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [canvasRef, onUndo, onRedo, onSave]);
}
