import * as fabric from 'fabric';
import type { CanvasTool } from '@/types/tools';

export class SelectionTool implements CanvasTool {
  activate(canvas: fabric.Canvas) {
    canvas.isDrawingMode = false;
    canvas.selection = true;
    canvas.defaultCursor = 'default';
    canvas.hoverCursor = 'move';
    canvas.forEachObject((obj) => {
      obj.selectable = true;
      obj.evented = true;
    });
  }

  deactivate(canvas: fabric.Canvas) {
    canvas.discardActiveObject();
    canvas.requestRenderAll();
  }
}
