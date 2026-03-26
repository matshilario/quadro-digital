'use client';

import { useToolStore } from '@/stores/useToolStore';

export default function ThicknessSlider() {
  const { strokeWidth, setStrokeWidth } = useToolStore();

  return (
    <div className="flex flex-col items-center gap-1 px-2">
      <div
        className="w-4 h-4 rounded-full bg-current flex items-center justify-center"
        style={{ transform: `scale(${0.3 + (strokeWidth / 50) * 0.7})` }}
      >
        <div className="w-full h-full rounded-full bg-gray-700 dark:bg-gray-300" />
      </div>
      <input
        type="range"
        min="1"
        max="50"
        value={strokeWidth}
        onChange={(e) => setStrokeWidth(Number(e.target.value))}
        className="w-8 h-20 appearance-none cursor-pointer accent-blue-500"
        style={{
          writingMode: 'vertical-lr' as any,
          direction: 'rtl',
        }}
        title={`Espessura: ${strokeWidth}px`}
      />
      <span className="text-[10px] text-gray-500 dark:text-gray-400">{strokeWidth}</span>
    </div>
  );
}
