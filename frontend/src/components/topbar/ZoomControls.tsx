'use client';

import { useUIStore } from '@/stores/useUIStore';

interface ZoomControlsProps {
  canvasRef: React.RefObject<any>;
}

export default function ZoomControls({ canvasRef }: ZoomControlsProps) {
  const { zoomLevel, setZoomLevel } = useUIStore();

  const handleZoom = (delta: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const newZoom = Math.min(Math.max(0.1, zoomLevel + delta), 5);
    const center = canvas.getCenterPoint();
    canvas.zoomToPoint(center, newZoom);
    setZoomLevel(newZoom);
  };

  const handleReset = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setViewportTransform([1, 0, 0, 1, 0, 0]);
    setZoomLevel(1);
  };

  return (
    <div className="flex items-center gap-1">
      <button
        onClick={() => handleZoom(-0.1)}
        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
        title="Diminuir zoom"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
      <button
        onClick={handleReset}
        className="px-2 py-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-xs font-medium min-w-[48px] text-center"
        title="Resetar zoom"
      >
        {Math.round(zoomLevel * 100)}%
      </button>
      <button
        onClick={() => handleZoom(0.1)}
        className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors text-sm"
        title="Aumentar zoom"
      >
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </button>
    </div>
  );
}
