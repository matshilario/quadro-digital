'use client';

import { useState } from 'react';
import { useToolStore } from '@/stores/useToolStore';
import { ShapeType, ToolType } from '@/types/tools';

const shapes = [
  { type: ShapeType.RECTANGLE, label: 'Retangulo', icon: '▭' },
  { type: ShapeType.CIRCLE, label: 'Circulo', icon: '○' },
  { type: ShapeType.TRIANGLE, label: 'Triangulo', icon: '△' },
  { type: ShapeType.LINE, label: 'Linha', icon: '╲' },
  { type: ShapeType.ARROW, label: 'Seta', icon: '→' },
];

export default function ShapeSelector() {
  const { activeShape, setActiveShape, activeTool, setTool } = useToolStore();
  const [isOpen, setIsOpen] = useState(false);

  if (activeTool !== ToolType.SHAPE) return null;

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center text-sm hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
        title="Escolher forma"
      >
        {shapes.find(s => s.type === activeShape)?.icon || '▭'}
      </button>
      {isOpen && (
        <div className="absolute left-full ml-2 top-0 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-1 flex flex-col gap-1 z-50">
          {shapes.map((shape) => (
            <button
              key={shape.type}
              onClick={() => {
                setActiveShape(shape.type);
                setTool(ToolType.SHAPE);
                setIsOpen(false);
              }}
              className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm transition-colors ${
                activeShape === shape.type
                  ? 'bg-blue-500 text-white'
                  : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400'
              }`}
              title={shape.label}
            >
              {shape.icon}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
