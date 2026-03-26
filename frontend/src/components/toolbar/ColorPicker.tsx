'use client';

import { useState } from 'react';
import { useToolStore } from '@/stores/useToolStore';
import { PRESET_COLORS } from '@/lib/constants';

export default function ColorPicker() {
  const { strokeColor, setStrokeColor } = useToolStore();
  const [showCustom, setShowCustom] = useState(false);

  return (
    <div className="flex flex-col items-center gap-1 px-1">
      <div className="grid grid-cols-2 gap-1">
        {PRESET_COLORS.map((color) => (
          <button
            key={color}
            onClick={() => setStrokeColor(color)}
            className={`w-5 h-5 rounded-full border-2 transition-all duration-150 ${
              strokeColor === color
                ? 'border-blue-500 scale-110 shadow-sm'
                : 'border-gray-200 dark:border-gray-600 hover:scale-105'
            }`}
            style={{ backgroundColor: color }}
            title={color}
          />
        ))}
      </div>
      <button
        onClick={() => setShowCustom(!showCustom)}
        className="w-8 h-5 rounded border border-dashed border-gray-300 dark:border-gray-600 text-[10px] text-gray-400 hover:border-gray-400 transition-colors"
      >
        +
      </button>
      {showCustom && (
        <input
          type="color"
          value={strokeColor}
          onChange={(e) => setStrokeColor(e.target.value)}
          className="w-8 h-6 cursor-pointer border-0 rounded bg-transparent"
        />
      )}
    </div>
  );
}
