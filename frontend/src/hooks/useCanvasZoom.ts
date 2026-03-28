'use client';

import { useEffect, useRef } from 'react';
import type * as fabric from 'fabric';
import { useUIStore } from '@/stores/useUIStore';
import { MIN_ZOOM, MAX_ZOOM } from '@/lib/constants';

export function useCanvasZoom(canvasRef: React.RefObject<fabric.Canvas | null>) {
  const isPanning = useRef(false);
  const lastPosX = useRef(0);
  const lastPosY = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Ctrl + scroll wheel = zoom
    const handleWheel = (opt: fabric.TPointerEventInfo<WheelEvent>) => {
      const e = opt.e;
      if (!e.ctrlKey) return;
      e.preventDefault();
      e.stopPropagation();

      const delta = e.deltaY;
      let zoom = canvas.getZoom();
      zoom *= 0.999 ** delta;
      zoom = Math.min(Math.max(MIN_ZOOM, zoom), MAX_ZOOM);

      const point = canvas.getScenePoint(e);
      canvas.zoomToPoint(point, zoom);
      useUIStore.getState().setZoomLevel(zoom);
    };

    // Right-click pan — use mouse:down:before to intercept before tools
    const handleMouseDownBefore = (opt: fabric.TPointerEventInfo) => {
      const e = opt.e as MouseEvent;
      if (e.button === 2) {
        isPanning.current = true;
        lastPosX.current = e.clientX;
        lastPosY.current = e.clientY;
        // Prevent fabric from processing this event further
        (opt as any).e.stopPropagation?.();
      }
    };

    const handleMouseMove = (opt: fabric.TPointerEventInfo) => {
      if (!isPanning.current) return;
      const e = opt.e as MouseEvent;
      const vpt = canvas.viewportTransform;
      if (vpt) {
        vpt[4] += e.clientX - lastPosX.current;
        vpt[5] += e.clientY - lastPosY.current;
        canvas.requestRenderAll();
        lastPosX.current = e.clientX;
        lastPosY.current = e.clientY;
      }
    };

    const handleMouseUp = (opt: fabric.TPointerEventInfo) => {
      const e = opt.e as MouseEvent;
      if (e.button === 2 || isPanning.current) {
        isPanning.current = false;
      }
    };

    // Disable context menu on canvas so right-click works for pan
    const upperCanvas = (canvas as any).upperCanvasEl as HTMLElement;
    const disableContextMenu = (e: Event) => e.preventDefault();
    upperCanvas.addEventListener('contextmenu', disableContextMenu);

    canvas.on('mouse:wheel', handleWheel);
    canvas.on('mouse:down:before', handleMouseDownBefore);
    canvas.on('mouse:move', handleMouseMove);
    canvas.on('mouse:up', handleMouseUp);

    return () => {
      canvas.off('mouse:wheel', handleWheel);
      canvas.off('mouse:down:before', handleMouseDownBefore);
      canvas.off('mouse:move', handleMouseMove);
      canvas.off('mouse:up', handleMouseUp);
      upperCanvas.removeEventListener('contextmenu', disableContextMenu);
    };
  }, [canvasRef]);
}
