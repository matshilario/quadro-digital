import * as fabric from 'fabric';
import type { CanvasTool } from '@/types/tools';

export class EraserTool implements CanvasTool {
  private handler: ((e: fabric.TPointerEventInfo) => void) | null = null;

  activate(canvas: fabric.Canvas) {
    canvas.isDrawingMode = false;
    canvas.selection = false;
    canvas.defaultCursor = 'pointer';
    canvas.hoverCursor = 'pointer';

    canvas.forEachObject((obj) => {
      obj.selectable = false;
      obj.hoverCursor = 'pointer';
    });

    this.handler = (e: fabric.TPointerEventInfo) => {
      if ((e.e as MouseEvent).button === 2) return;
      const result = canvas.findTarget(e.e);
      const target = result && 'target' in result ? (result as any).target : result;
      if (target && target instanceof fabric.FabricObject) {
        canvas.remove(target);
        canvas.requestRenderAll();
      }
    };
    canvas.on('mouse:down', this.handler);
  }

  deactivate(canvas: fabric.Canvas) {
    if (this.handler) {
      canvas.off('mouse:down', this.handler);
      this.handler = null;
    }
    canvas.defaultCursor = 'default';
    canvas.hoverCursor = 'move';
    canvas.forEachObject((obj) => {
      obj.selectable = true;
      obj.hoverCursor = 'move';
    });
  }
}
