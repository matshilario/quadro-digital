import type * as fabric from 'fabric';

export function serializeCanvas(canvas: fabric.Canvas): string {
  return JSON.stringify(canvas.toJSON());
}

export async function deserializeCanvas(canvas: fabric.Canvas, json: string): Promise<void> {
  const data = JSON.parse(json);
  await canvas.loadFromJSON(data);
  canvas.requestRenderAll();
}
