import * as fabric from 'fabric';
import type { CanvasTool } from '@/types/tools';

export class PenTool implements CanvasTool {
  private color: string;
  private width: number;
  private opacity: number;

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

  activate(canvas: fabric.Canvas) {
    canvas.isDrawingMode = true;
    canvas.selection = false;
    const brush = new fabric.PencilBrush(canvas);
    brush.color = this.color;
    brush.width = this.width;
    brush.strokeLineCap = 'round';
    brush.strokeLineJoin = 'round';
    canvas.freeDrawingBrush = brush;
    canvas.defaultCursor = 'crosshair';
    canvas.hoverCursor = 'crosshair';
  }

  deactivate(canvas: fabric.Canvas) {
    canvas.isDrawingMode = false;
    canvas.defaultCursor = 'default';
    canvas.hoverCursor = 'move';
  }

  updateBrush(canvas: fabric.Canvas, color: string, width: number, opacity: number) {
    this.color = color;
    this.width = width;
    this.opacity = opacity;
    if (canvas.freeDrawingBrush) {
      canvas.freeDrawingBrush.color = color;
      canvas.freeDrawingBrush.width = width;
    }
  }
}
