'use client';

import { useEffect } from 'react';
import type * as fabric from 'fabric';
import { ImageTool } from '@/lib/fabric/tools/ImageTool';

export function useClipboardPaste(canvasRef: React.RefObject<fabric.Canvas | null>) {
  useEffect(() => {
    const handlePaste = async (e: ClipboardEvent) => {
      const canvas = canvasRef.current;
      if (!canvas) return;

      const items = e.clipboardData?.items;
      if (!items) return;

      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          e.preventDefault();
          const file = item.getAsFile();
          if (file) {
            await ImageTool.addImageFromFile(canvas, file);
          }
          return;
        }
      }
    };

    document.addEventListener('paste', handlePaste);
    return () => document.removeEventListener('paste', handlePaste);
  }, [canvasRef]);
}
