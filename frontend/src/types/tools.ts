export enum ToolType {
  SELECT = 'select',
  PEN = 'pen',
  ERASER = 'eraser',
  TEXT = 'text',
  SHAPE = 'shape',
  IMAGE = 'image',
  EQUATION = 'equation',
}

export enum ShapeType {
  RECTANGLE = 'rectangle',
  CIRCLE = 'circle',
  TRIANGLE = 'triangle',
  LINE = 'line',
  ARROW = 'arrow',
}

export interface CanvasTool {
  activate(canvas: any): void;
  deactivate(canvas: any): void;
}
