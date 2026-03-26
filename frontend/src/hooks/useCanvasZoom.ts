'use client';

import { useEffect, useRef } from 'react';
import type * as fabric from 'fabric';
import { useUIStore } from '@/stores/useUIStore';
import { MIN_ZOOM, MAX_ZOOM } from '@/lib/constants';

export function useCanvasZoom(canvasRef: React.RefObject<fabric.Canvas | null>) {
  const isPanning = useRef(false);
  const lastPosX = useRef(0);
  const lastPosY = useRef(0);
  const spacePressed = useRef(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const handleWheel = (opt: fabric.TPointerEventInfo<WheelEvent>) => {
      const e = opt.e;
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

    canvas.on('mouse:wheel', handleWheel);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !spacePressed.current) {
        spacePressed.current = true;
        if (canvas) {
          canvas.defaultCursor = 'grab';
          canvas.hoverCursor = 'grab';
        }
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        spacePressed.current = false;
        isPanning.current = false;
        if (canvas) {
          canvas.defaultCursor = 'default';
          canvas.hoverCursor = 'move';
        }
      }
    };

    const handleMouseDown = (opt: fabric.TPointerEventInfo) => {
      if (spacePressed.current) {
        isPanning.current = true;
        canvas.defaultCursor = 'grabbing';
        const e = opt.e as MouseEvent;
        lastPosX.current = e.clientX;
        lastPosY.current = e.clientY;
      }
    };

    const handleMouseMove = (opt: fabric.TPointerEventInfo) => {
      if (isPanning.current) {
        const e = opt.e as MouseEvent;
        const vpt = canvas.viewportTransform;
        if (vpt) {
          vpt[4] += e.clientX - lastPosX.current;
          vpt[5] += e.clientY - lastPosY.current;
          canvas.requestRenderAll();
          lastPosX.current = e.clientX;
          lastPosY.current = e.clientY;
        }
      }
    };

    const handleMouseUp = () => {
      isPanning.current = false;
      if (spacePressed.current) {
        canvas.defaultCursor = 'grab';
      }
    };

    canvas.on('mouse:down', handleMouseDown);
    canvas.on('mouse:move', handleMouseMove);
    canvas.on('mouse:up', handleMouseUp);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      canvas.off('mouse:wheel', handleWheel);
      canvas.off('mouse:down', handleMouseDown);
      canvas.off('mouse:move', handleMouseMove);
      canvas.off('mouse:up', handleMouseUp);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [canvasRef]);
}
