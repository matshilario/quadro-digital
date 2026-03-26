'use client';

import { useEffect, useRef, useState } from 'react';
import { useCardStore } from '@/stores/useCardStore';

export default function CardPiP() {
  const { cards, pinnedCardId, unpinCard } = useCardStore();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [position, setPosition] = useState({ x: 20, y: 20 });
  const [size, setSize] = useState({ w: 320, h: 200 });
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const dragOffset = useRef({ x: 0, y: 0 });

  const pinnedCard = cards.find((c) => c.id === pinnedCardId);

  // Render pinned card canvas
  useEffect(() => {
    if (!pinnedCard || !canvasRef.current) return;

    const renderCanvas = async () => {
      const fabric = await import('fabric');
      const el = canvasRef.current!;
      const staticCanvas = new fabric.StaticCanvas(el, {
        width: size.w - 16,
        height: size.h - 44,
        backgroundColor: '#ffffff',
      });

      if (pinnedCard.canvasJson && pinnedCard.canvasJson !== '{}') {
        try {
          await staticCanvas.loadFromJSON(JSON.parse(pinnedCard.canvasJson));
          // Fit content to PiP size
          const objects = staticCanvas.getObjects();
          if (objects.length > 0) {
            // Calculate bounding box of all objects
            let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
            for (const obj of objects) {
              const bound = obj.getBoundingRect();
              minX = Math.min(minX, bound.left);
              minY = Math.min(minY, bound.top);
              maxX = Math.max(maxX, bound.left + bound.width);
              maxY = Math.max(maxY, bound.top + bound.height);
            }
            const contentW = maxX - minX || 1;
            const contentH = maxY - minY || 1;
            const pipW = size.w - 32;
            const pipH = size.h - 60;
            const scale = Math.min(pipW / contentW, pipH / contentH, 1);
            staticCanvas.setZoom(scale);
            staticCanvas.absolutePan(
              new fabric.Point(
                minX * scale - (pipW - contentW * scale) / 2,
                minY * scale - (pipH - contentH * scale) / 2
              )
            );
          }
          staticCanvas.requestRenderAll();
        } catch {
          // Invalid JSON, render empty
        }
      }

      return () => {
        staticCanvas.dispose();
      };
    };

    const cleanup = renderCanvas();
    return () => {
      cleanup.then((fn) => fn?.());
    };
  }, [pinnedCard, size]);

  // Drag handlers
  const handleMouseDown = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('[data-resize]')) return;
    setIsDragging(true);
    dragOffset.current = { x: e.clientX - position.x, y: e.clientY - position.y };
  };

  useEffect(() => {
    if (!isDragging && !isResizing) return;

    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        setPosition({
          x: Math.max(0, e.clientX - dragOffset.current.x),
          y: Math.max(0, e.clientY - dragOffset.current.y),
        });
      }
      if (isResizing) {
        const rect = containerRef.current?.parentElement?.getBoundingClientRect();
        if (rect) {
          setSize({
            w: Math.max(200, e.clientX - position.x),
            h: Math.max(140, e.clientY - position.y),
          });
        }
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, isResizing, position]);

  if (!pinnedCard) return null;

  return (
    <div
      ref={containerRef}
      className="absolute z-30 bg-white dark:bg-gray-800 rounded-xl shadow-2xl border border-gray-200 dark:border-gray-700 overflow-hidden select-none"
      style={{ left: position.x, top: position.y, width: size.w, height: size.h }}
    >
      {/* Header */}
      <div
        className="h-7 bg-gray-100 dark:bg-gray-700 flex items-center justify-between px-2 cursor-grab active:cursor-grabbing"
        onMouseDown={handleMouseDown}
      >
        <div className="flex items-center gap-1.5">
          <span className="text-amber-500 text-[10px]">📌</span>
          <span className="text-[11px] font-medium text-gray-600 dark:text-gray-300 truncate max-w-[200px]">
            {pinnedCard.name}
          </span>
        </div>
        <button
          onClick={unpinCard}
          className="w-4 h-4 rounded flex items-center justify-center text-gray-400 hover:text-gray-600 hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
          title="Fechar"
        >
          <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      {/* Canvas */}
      <div className="p-2">
        <canvas ref={canvasRef} className="rounded border border-gray-100 dark:border-gray-600" />
      </div>

      {/* Resize handle */}
      <div
        data-resize
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize"
        onMouseDown={(e) => { e.stopPropagation(); setIsResizing(true); }}
      >
        <svg width="12" height="12" viewBox="0 0 12 12" className="absolute bottom-0.5 right-0.5 text-gray-400">
          <path d="M10 2L2 10M10 6L6 10M10 10L10 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    </div>
  );
}
