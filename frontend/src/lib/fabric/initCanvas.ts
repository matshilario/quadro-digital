import * as fabric from 'fabric';

export function initCanvas(canvasElement: HTMLCanvasElement, width: number, height: number): fabric.Canvas {
  const canvas = new fabric.Canvas(canvasElement, {
    width,
    height,
    backgroundColor: '#ffffff',
    isDrawingMode: false,
    preserveObjectStacking: true,
    selection: true,
    renderOnAddRemove: true,
    stopContextMenu: true,
    fireRightClick: true,
  });

  return canvas;
}
