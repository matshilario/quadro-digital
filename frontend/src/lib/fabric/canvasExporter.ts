import type * as fabric from 'fabric';

export function exportAsPNG(canvas: fabric.Canvas, filename = 'quadro-digital.png') {
  const dataUrl = canvas.toDataURL({
    format: 'png',
    quality: 1,
    multiplier: 2,
  });

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export async function exportAsPDF(canvas: fabric.Canvas, filename = 'quadro-digital.pdf') {
  const { default: jsPDF } = await import('jspdf');

  const canvasWidth = canvas.getWidth();
  const canvasHeight = canvas.getHeight();

  const orientation = canvasWidth > canvasHeight ? 'landscape' : 'portrait';
  const pdf = new jsPDF({
    orientation,
    unit: 'px',
    format: [canvasWidth, canvasHeight],
  });

  const dataUrl = canvas.toDataURL({
    format: 'png',
    quality: 1,
    multiplier: 2,
  });

  pdf.addImage(dataUrl, 'PNG', 0, 0, canvasWidth, canvasHeight);
  pdf.save(filename);
}
