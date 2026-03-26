import * as fabric from 'fabric';
import type { CanvasTool } from '@/types/tools';

export class ImageTool implements CanvasTool {
  activate(canvas: fabric.Canvas) {
    canvas.isDrawingMode = false;
    canvas.selection = true;
    canvas.defaultCursor = 'default';
  }

  deactivate(canvas: fabric.Canvas) {
    canvas.defaultCursor = 'default';
  }

  static async addImageFromFile(canvas: fabric.Canvas, file: File) {
    return new Promise<void>((resolve) => {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const dataUrl = e.target?.result as string;
        await ImageTool.addImageFromUrl(canvas, dataUrl);
        resolve();
      };
      reader.readAsDataURL(file);
    });
  }

  static async addImageFromUrl(canvas: fabric.Canvas, url: string) {
    const imgElement = await fabric.FabricImage.fromURL(url, { crossOrigin: 'anonymous' });
    const canvasWidth = canvas.getWidth();
    const canvasHeight = canvas.getHeight();
    const maxWidth = canvasWidth * 0.6;
    const maxHeight = canvasHeight * 0.6;

    const imgWidth = imgElement.width || 200;
    const imgHeight = imgElement.height || 200;
    const scale = Math.min(maxWidth / imgWidth, maxHeight / imgHeight, 1);

    imgElement.set({
      left: (canvasWidth - imgWidth * scale) / 2,
      top: (canvasHeight - imgHeight * scale) / 2,
      scaleX: scale,
      scaleY: scale,
    });

    canvas.add(imgElement);
    canvas.setActiveObject(imgElement);
    canvas.requestRenderAll();
  }
}
