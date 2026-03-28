import * as fabric from 'fabric';
import type { CanvasTool } from '@/types/tools';
import { useToolStore } from '@/stores/useToolStore';

export class SelectionTool implements CanvasTool {
  private selectionHandler: ((e: any) => void) | null = null;
  private unsubscribe: (() => void) | null = null;

  activate(canvas: fabric.Canvas) {
    canvas.isDrawingMode = false;
    canvas.selection = true;
    canvas.defaultCursor = 'default';
    canvas.hoverCursor = 'move';
    canvas.forEachObject((obj) => {
      obj.selectable = true;
      obj.evented = true;
    });

    // When an object is selected, read its color into the store
    this.selectionHandler = () => {
      const obj = canvas.getActiveObject();
      if (!obj) return;
      const stroke = obj.stroke;
      if (stroke && typeof stroke === 'string' && stroke.startsWith('#')) {
        useToolStore.getState().setStrokeColor(stroke);
      }
      const fill = obj.fill;
      if (fill && typeof fill === 'string' && fill !== 'transparent') {
        useToolStore.getState().setFillColor(fill as string);
      }
    };
    canvas.on('selection:created', this.selectionHandler);
    canvas.on('selection:updated', this.selectionHandler);

    // When color changes in the store, apply to selected object
    this.unsubscribe = useToolStore.subscribe((state, prevState) => {
      const obj = canvas.getActiveObject();
      if (!obj) return;
      if (state.strokeColor !== prevState.strokeColor) {
        obj.set('stroke', state.strokeColor);
        // For text objects, also change fill (text color)
        if (obj instanceof fabric.IText) {
          obj.set('fill', state.strokeColor);
        }
        canvas.requestRenderAll();
      }
      if (state.fillColor !== prevState.fillColor) {
        if (!(obj instanceof fabric.IText)) {
          obj.set('fill', state.fillColor);
          canvas.requestRenderAll();
        }
      }
    });
  }

  deactivate(canvas: fabric.Canvas) {
    if (this.selectionHandler) {
      canvas.off('selection:created', this.selectionHandler);
      canvas.off('selection:updated', this.selectionHandler);
      this.selectionHandler = null;
    }
    if (this.unsubscribe) {
      this.unsubscribe();
      this.unsubscribe = null;
    }
    canvas.discardActiveObject();
    canvas.requestRenderAll();
  }
}
