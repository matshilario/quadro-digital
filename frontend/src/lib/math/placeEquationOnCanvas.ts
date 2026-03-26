import * as fabric from 'fabric';
import { equationToImage } from './equationToImage';

export async function placeEquationOnCanvas(
  canvas: fabric.Canvas,
  latex: string,
  position?: { x: number; y: number }
) {
  const dataUrl = await equationToImage(latex);

  const imgElement = await fabric.FabricImage.fromURL(dataUrl);

  const canvasWidth = canvas.getWidth();
  const canvasHeight = canvas.getHeight();
  const imgWidth = imgElement.width || 100;
  const imgHeight = imgElement.height || 50;

  // Scale down if too large (equations from html2canvas at 3x can be big)
  const maxWidth = canvasWidth * 0.5;
  const scale = Math.min(maxWidth / imgWidth, 1);

  imgElement.set({
    left: position?.x ?? (canvasWidth - imgWidth * scale) / 2,
    top: position?.y ?? (canvasHeight - imgHeight * scale) / 2,
    scaleX: scale,
    scaleY: scale,
    data: { type: 'equation', latex },
  });

  canvas.add(imgElement);
  canvas.setActiveObject(imgElement);
  canvas.requestRenderAll();
}
