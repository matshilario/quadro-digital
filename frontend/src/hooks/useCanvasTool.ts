'use client';

import { useEffect, useRef } from 'react';
import type * as fabric from 'fabric';
import { useToolStore } from '@/stores/useToolStore';
import { getToolInstance, PenTool, ShapeTool, TextTool } from '@/lib/fabric/tools';
import { ToolType } from '@/types/tools';

export function useCanvasTool(canvasRef: React.RefObject<fabric.Canvas | null>) {
  const prevToolRef = useRef<ToolType | null>(null);
  const {
    activeTool,
    strokeColor,
    fillColor,
    strokeWidth,
    opacity,
    fontSize,
    fontFamily,
    activeShape,
  } = useToolStore();

  // Handle tool switching
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Deactivate previous tool (always deactivate, even if same tool, to avoid duplicate listeners)
    if (prevToolRef.current !== null) {
      const prevTool = getToolInstance(prevToolRef.current);
      prevTool.deactivate(canvas);
    }

    // Activate new tool
    const tool = getToolInstance(activeTool);

    // Configure tool-specific options before activating
    if (activeTool === ToolType.PEN) {
      (tool as PenTool).configure(strokeColor, strokeWidth, opacity);
    } else if (activeTool === ToolType.SHAPE) {
      (tool as ShapeTool).configure(activeShape, strokeColor, fillColor, strokeWidth);
    } else if (activeTool === ToolType.TEXT) {
      (tool as TextTool).configure(fontSize, fontFamily, strokeColor);
    }

    tool.activate(canvas);
    prevToolRef.current = activeTool;
  }, [canvasRef, activeTool, strokeColor, fillColor, strokeWidth, opacity, fontSize, fontFamily, activeShape]);

  // Update pen brush in real-time when color/width changes
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || activeTool !== ToolType.PEN) return;
    const pen = getToolInstance(ToolType.PEN) as PenTool;
    pen.updateBrush(canvas, strokeColor, strokeWidth, opacity);
  }, [canvasRef, activeTool, strokeColor, strokeWidth, opacity]);
}
