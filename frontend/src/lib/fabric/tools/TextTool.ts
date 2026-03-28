import * as fabric from 'fabric';
import type { CanvasTool } from '@/types/tools';

export class TextTool implements CanvasTool {
  private fontSize = 24;
  private fontFamily = 'Arial';
  private color = '#000000';
  private handler: ((e: fabric.TPointerEventInfo) => void) | null = null;

  configure(fontSize: number, fontFamily: string, color: string) {
    this.fontSize = fontSize;
    this.fontFamily = fontFamily;
    this.color = color;
  }

  activate(canvas: fabric.Canvas) {
    canvas.isDrawingMode = false;
    canvas.selection = false;
    canvas.defaultCursor = 'text';
    canvas.hoverCursor = 'text';

    canvas.forEachObject((obj) => {
      obj.selectable = false;
      obj.evented = false;
    });

    this.handler = (e: fabric.TPointerEventInfo) => {
      if ((e.e as MouseEvent).button === 2) return;
      // Check if clicking on an existing IText that's being edited
      const active = canvas.getActiveObject();
      if (active && active instanceof fabric.IText && (active as any).isEditing) {
        return;
      }
      // Exit editing on previous text if any
      if (active && active instanceof fabric.IText) {
        active.exitEditing();
        active.selectable = false;
        active.evented = false;
      }
      const pointer = canvas.getScenePoint(e.e);
      const text = new fabric.IText('', {
        left: pointer.x,
        top: pointer.y,
        fontSize: this.fontSize,
        fontFamily: this.fontFamily,
        fill: this.color,
        editable: true,
      });
      canvas.add(text);
      canvas.setActiveObject(text);
      text.enterEditing();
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
      obj.evented = true;
    });
  }
}
