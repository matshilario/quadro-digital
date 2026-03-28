import * as fabric from 'fabric';
import { ShapeType, type CanvasTool } from '@/types/tools';

export class ShapeTool implements CanvasTool {
  private shapeType: ShapeType = ShapeType.RECTANGLE;
  private strokeColor = '#000000';
  private fillColor = 'transparent';
  private strokeWidth = 3;
  private isDrawing = false;
  private isDragging = false;
  private dragTarget: fabric.FabricObject | null = null;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private startX = 0;
  private startY = 0;
  private currentShape: fabric.FabricObject | null = null;

  private mouseDownHandler: ((e: fabric.TPointerEventInfo) => void) | null = null;
  private mouseMoveHandler: ((e: fabric.TPointerEventInfo) => void) | null = null;
  private mouseUpHandler: ((e: fabric.TPointerEventInfo) => void) | null = null;

  configure(shapeType: ShapeType, strokeColor: string, fillColor: string, strokeWidth: number) {
    this.shapeType = shapeType;
    this.strokeColor = strokeColor;
    this.fillColor = fillColor;
    this.strokeWidth = strokeWidth;
  }

  private findObjectAt(canvas: fabric.Canvas, e: MouseEvent): fabric.FabricObject | null {
    const pointer = canvas.getScenePoint(e);
    const objects = canvas.getObjects();
    // Iterate in reverse (top-most first)
    for (let i = objects.length - 1; i >= 0; i--) {
      const obj = objects[i];
      if (obj === this.currentShape) continue;
      if (obj.containsPoint(pointer)) {
        return obj;
      }
    }
    return null;
  }

  activate(canvas: fabric.Canvas) {
    canvas.isDrawingMode = false;
    canvas.selection = false;
    canvas.defaultCursor = 'crosshair';
    canvas.hoverCursor = 'crosshair';

    canvas.forEachObject((obj) => {
      obj.selectable = false;
      obj.evented = false;
    });

    this.mouseDownHandler = (e: fabric.TPointerEventInfo) => {
      if ((e.e as MouseEvent).button === 2) return;
      const pointer = canvas.getScenePoint(e.e);
      const target = this.findObjectAt(canvas, e.e as MouseEvent);

      if (target) {
        // Start dragging existing object
        this.isDragging = true;
        this.dragTarget = target;
        this.dragOffsetX = pointer.x - (target.left || 0);
        this.dragOffsetY = pointer.y - (target.top || 0);
        canvas.defaultCursor = 'grabbing';
        return;
      }

      // Start creating new shape
      this.isDrawing = true;
      this.startX = pointer.x;
      this.startY = pointer.y;
      this.currentShape = this.createShape(pointer.x, pointer.y);
      if (this.currentShape) {
        canvas.add(this.currentShape);
      }
    };

    this.mouseMoveHandler = (e: fabric.TPointerEventInfo) => {
      if ((e.e as MouseEvent).buttons === 2) return; // right-click held = pan
      const pointer = canvas.getScenePoint(e.e);

      // Dragging existing object
      if (this.isDragging && this.dragTarget) {
        this.dragTarget.set({
          left: pointer.x - this.dragOffsetX,
          top: pointer.y - this.dragOffsetY,
        });
        this.dragTarget.setCoords();
        canvas.requestRenderAll();
        return;
      }

      // Drawing new shape
      if (this.isDrawing && this.currentShape) {
        this.updateShape(pointer.x, pointer.y);
        canvas.requestRenderAll();
        return;
      }

      // Hover: change cursor when over an existing object
      const target = this.findObjectAt(canvas, e.e as MouseEvent);
      if (target) {
        canvas.defaultCursor = 'grab';
        (canvas as any).upperCanvasEl.style.cursor = 'grab';
      } else {
        canvas.defaultCursor = 'crosshair';
        (canvas as any).upperCanvasEl.style.cursor = 'crosshair';
      }
    };

    this.mouseUpHandler = (e: fabric.TPointerEventInfo) => {
      if ((e.e as MouseEvent).button === 2) return;
      if (this.isDragging && this.dragTarget) {
        this.dragTarget.setCoords();
        this.isDragging = false;
        this.dragTarget = null;
        canvas.defaultCursor = 'crosshair';
        return;
      }

      if (!this.isDrawing) return;
      this.isDrawing = false;
      if (this.currentShape) {
        this.currentShape.setCoords();
        this.currentShape.selectable = false;
        this.currentShape.evented = false;
      }
      this.currentShape = null;
    };

    canvas.on('mouse:down', this.mouseDownHandler);
    canvas.on('mouse:move', this.mouseMoveHandler);
    canvas.on('mouse:up', this.mouseUpHandler);
  }

  deactivate(canvas: fabric.Canvas) {
    if (this.mouseDownHandler) canvas.off('mouse:down', this.mouseDownHandler);
    if (this.mouseMoveHandler) canvas.off('mouse:move', this.mouseMoveHandler);
    if (this.mouseUpHandler) canvas.off('mouse:up', this.mouseUpHandler);
    this.mouseDownHandler = null;
    this.mouseMoveHandler = null;
    this.mouseUpHandler = null;
    this.isDrawing = false;
    this.currentShape = null;
    this.isDragging = false;
    this.dragTarget = null;
    canvas.defaultCursor = 'default';
    canvas.hoverCursor = 'move';
    canvas.forEachObject((obj) => {
      obj.selectable = true;
      obj.evented = true;
    });
  }

  private createShape(x: number, y: number): fabric.FabricObject | null {
    const opts = {
      left: x,
      top: y,
      stroke: this.strokeColor,
      fill: this.fillColor,
      strokeWidth: this.strokeWidth,
      strokeUniform: true,
    };

    switch (this.shapeType) {
      case ShapeType.RECTANGLE:
        return new fabric.Rect({ ...opts, width: 1, height: 1 });
      case ShapeType.CIRCLE:
        return new fabric.Ellipse({ ...opts, rx: 1, ry: 1 });
      case ShapeType.TRIANGLE:
        return new fabric.Triangle({ ...opts, width: 1, height: 1 });
      case ShapeType.LINE:
        return new fabric.Line([x, y, x, y], {
          stroke: this.strokeColor,
          strokeWidth: this.strokeWidth,
          strokeUniform: true,
        });
      case ShapeType.ARROW:
        return new fabric.Line([x, y, x, y], {
          stroke: this.strokeColor,
          strokeWidth: this.strokeWidth,
          strokeUniform: true,
        });
      default:
        return null;
    }
  }

  private updateShape(x: number, y: number) {
    if (!this.currentShape) return;

    switch (this.shapeType) {
      case ShapeType.RECTANGLE: {
        const rect = this.currentShape as fabric.Rect;
        const width = Math.abs(x - this.startX);
        const height = Math.abs(y - this.startY);
        rect.set({
          left: Math.min(this.startX, x),
          top: Math.min(this.startY, y),
          width,
          height,
        });
        break;
      }
      case ShapeType.CIRCLE: {
        const ellipse = this.currentShape as fabric.Ellipse;
        const rx = Math.abs(x - this.startX) / 2;
        const ry = Math.abs(y - this.startY) / 2;
        ellipse.set({
          left: Math.min(this.startX, x),
          top: Math.min(this.startY, y),
          rx,
          ry,
        });
        break;
      }
      case ShapeType.TRIANGLE: {
        const tri = this.currentShape as fabric.Triangle;
        tri.set({
          left: Math.min(this.startX, x),
          top: Math.min(this.startY, y),
          width: Math.abs(x - this.startX),
          height: Math.abs(y - this.startY),
        });
        break;
      }
      case ShapeType.LINE:
      case ShapeType.ARROW: {
        const line = this.currentShape as fabric.Line;
        line.set({ x2: x, y2: y });
        break;
      }
    }
  }
}
