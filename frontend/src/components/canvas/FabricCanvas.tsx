'use client';

import { useRef, useEffect } from 'react';
import { useCanvas } from '@/hooks/useCanvas';
import { useCanvasTool } from '@/hooks/useCanvasTool';
import { useClipboardPaste } from '@/hooks/useClipboardPaste';
import { useCanvasZoom } from '@/hooks/useCanvasZoom';
import { useUIStore } from '@/stores/useUIStore';
import { ImageTool } from '@/lib/fabric/tools/ImageTool';
import type * as fabric from 'fabric';

interface FabricCanvasProps {
  canvasRef: React.MutableRefObject<fabric.Canvas | null>;
}

export default function FabricCanvas({ canvasRef }: FabricCanvasProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const internalCanvasRef = useCanvas(containerRef);

  // Sync internal canvas ref to external ref
  useEffect(() => {
    const interval = setInterval(() => {
      if (internalCanvasRef.current && canvasRef.current !== internalCanvasRef.current) {
        canvasRef.current = internalCanvasRef.current;
      }
    }, 100);
    return () => clearInterval(interval);
  }, [canvasRef, internalCanvasRef]);

  useCanvasTool(internalCanvasRef);
  useClipboardPaste(internalCanvasRef);
  useCanvasZoom(internalCanvasRef);

  const theme = useUIStore((s) => s.theme);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const canvas = internalCanvasRef.current;
    if (!canvas) return;

    const files = Array.from(e.dataTransfer.files);
    for (const file of files) {
      if (file.type.startsWith('image/')) {
        await ImageTool.addImageFromFile(canvas, file);
      }
    }
  };

  return (
    <div
      ref={containerRef}
      className={`flex-1 w-full h-full overflow-hidden relative ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}
      onDragOver={handleDragOver}
      onDrop={handleDrop}
      style={{
        backgroundImage: theme === 'dark'
          ? 'radial-gradient(circle, #374151 1px, transparent 1px)'
          : 'radial-gradient(circle, #d1d5db 1px, transparent 1px)',
        backgroundSize: '24px 24px',
      }}
    />
  );
}
