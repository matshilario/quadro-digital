import * as fabric from 'fabric';
import type { CanvasTool } from '@/types/tools';

export class PenTool implements CanvasTool {
  private color: string;
  private width: number;
  private opacity: number;
  private rightClickHandler: ((e: fabric.TPointerEventInfo) => void) | null = null;
  private restoreHandler: ((e: fabric.TPointerEventInfo) => void) | null = null;

  constructor(color = '#000000', width = 3, opacity = 1) {
    this.color = color;
    this.width = width;
    this.opacity = opacity;
  }

  configure(color: string, width: number, opacity: number) {
    this.color = color;
    this.width = width;
    this.opacity = opacity;
  }

  private colorWithOpacity(): string {
    const hex = this.color.replace('#', '');
    const r = parseInt(hex.substring(0, 2), 16);
    const g = parseInt(hex.substring(2, 4), 16);
    const b = parseInt(hex.substring(4, 6), 16);
    return `rgba(${r},${g},${b},${this.opacity})`;
  }

  activate(canvas: fabric.Canvas) {
    canvas.isDrawingMode = true;
    canvas.selection = false;
    const brush = new fabric.PencilBrush(canvas);
    brush.color = this.colorWithOpacity();
    brush.width = this.width;
    brush.strokeLineCap = 'round';
    brush.strokeLineJoin = 'round';
    canvas.freeDrawingBrush = brush;
    canvas.defaultCursor = 'crosshair';
    canvas.hoverCursor = 'crosshair';

    // Disable drawing on right-click so pan works
    this.rightClickHandler = (e: fabric.TPointerEventInfo) => {
      if ((e.e as MouseEvent).button === 2) {
        canvas.isDrawingMode = false;
      }
    };
    this.restoreHandler = (e: fabric.TPointerEventInfo) => {
      if ((e.e as MouseEvent).button === 2) {
        canvas.isDrawingMode = true;
      }
    };
    canvas.on('mouse:down:before', this.rightClickHandler);
    canvas.on('mouse:up', this.restoreHandler);

    // Disable object interaction during drawing
    canvas.forEachObject((obj) => {
      obj.selectable = false;
      obj.evented = false;
    });
  }

  deactivate(canvas: fabric.Canvas) {
    if (this.rightClickHandler) {
      canvas.off('mouse:down:before', this.rightClickHandler);
      this.rightClickHandler = null;
    }
    if (this.restoreHandler) {
      canvas.off('mouse:up', this.restoreHandler);
      this.restoreHandler = null;
    }
    canvas.isDrawingMode = false;
    canvas.defaultCursor = 'default';
    canvas.hoverCursor = 'move';
    canvas.forEachObject((obj) => {
      obj.selectable = true;
      obj.evented = true;
    });
  }

  updateBrush(canvas: fabric.Canvas, color: string, width: number, opacity: number) {
    this.color = color;
    this.width = width;
    this.opacity = opacity;
    if (canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush.color = this.colorWithOpacity();
      canvas.freeDrawingBrush.width = width;
    }
  }
}
