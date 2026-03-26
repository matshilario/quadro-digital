'use client';

import ToolButton from './ToolButton';
import ColorPicker from './ColorPicker';
import ThicknessSlider from './ThicknessSlider';
import ShapeSelector from './ShapeSelector';
import { ToolType } from '@/types/tools';
import { useToolStore } from '@/stores/useToolStore';
import { useUIStore } from '@/stores/useUIStore';

// SVG Icons as inline components
const CursorIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M3 3l7.07 16.97 2.51-7.39 7.39-2.51z" />
  </svg>
);

const PenIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 19l7-7 3 3-7 7-3-3z" />
    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="M2 2l7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </svg>
);

const EraserIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M7 21h10" />
    <path d="M5.5 13.5L12 7l7 7-4.5 4.5c-.8.8-2 .8-2.8 0L5.5 13.5z" />
  </svg>
);

const TextIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="4 7 4 4 20 4 20 7" />
    <line x1="9" y1="20" x2="15" y2="20" />
    <line x1="12" y1="4" x2="12" y2="20" />
  </svg>
);

const ShapeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
  </svg>
);

const ImageIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </svg>
);

const MathIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 20h4l4-16h4" />
    <path d="M15 7h5" />
    <path d="M15 12h5" />
  </svg>
);

interface ToolbarProps {
  onImageUpload?: () => void;
  onEquationOpen?: () => void;
}

export default function Toolbar({ onImageUpload, onEquationOpen }: ToolbarProps) {
  const activeTool = useToolStore((s) => s.activeTool);

  return (
    <div className="absolute left-3 top-1/2 -translate-y-1/2 z-20">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700 p-1.5 flex flex-col items-center gap-1">
        <ToolButton tool={ToolType.SELECT} icon={<CursorIcon />} label="Selecionar" shortcut="V" />
        <ToolButton tool={ToolType.PEN} icon={<PenIcon />} label="Pincel" shortcut="P" />
        <ToolButton tool={ToolType.ERASER} icon={<EraserIcon />} label="Borracha" shortcut="E" />
        <ToolButton tool={ToolType.TEXT} icon={<TextIcon />} label="Texto" shortcut="T" />
        <ToolButton
          tool={ToolType.SHAPE}
          icon={<ShapeIcon />}
          label="Formas"
          shortcut="S"
        />
        <ToolButton
          tool={ToolType.IMAGE}
          icon={<ImageIcon />}
          label="Imagem"
          shortcut="I"
          onClick={onImageUpload}
        />
        <ToolButton
          tool={ToolType.EQUATION}
          icon={<MathIcon />}
          label="Equacao"
          shortcut="M"
          onClick={onEquationOpen}
        />

        {/* Divider */}
        <div className="w-6 h-px bg-gray-200 dark:bg-gray-700 my-1" />

        {/* Shape selector submenu */}
        <ShapeSelector />

        {/* Color picker */}
        <ColorPicker />

        {/* Divider */}
        <div className="w-6 h-px bg-gray-200 dark:bg-gray-700 my-1" />

        {/* Thickness */}
        <ThicknessSlider />
      </div>
    </div>
  );
}
