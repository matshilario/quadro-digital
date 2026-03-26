'use client';

import UndoRedoButtons from './UndoRedoButtons';
import ZoomControls from './ZoomControls';
import ExportMenu from './ExportMenu';
import { useUIStore } from '@/stores/useUIStore';
import { useToolStore } from '@/stores/useToolStore';
import { ToolType } from '@/types/tools';
import { FONT_FAMILIES, FONT_SIZES } from '@/lib/constants';

interface TopBarProps {
  canvasRef: React.RefObject<any>;
  onUndo: () => void;
  onRedo: () => void;
  onSave?: () => void;
  onExportPNG: () => void;
  onExportPDF: () => void;
  title?: string;
  onTitleChange?: (title: string) => void;
}

export default function TopBar({
  canvasRef,
  onUndo,
  onRedo,
  onSave,
  onExportPNG,
  onExportPDF,
  title = 'Novo Quadro',
  onTitleChange,
}: TopBarProps) {
  const { theme, toggleTheme } = useUIStore();
  const {
    activeTool,
    fillColor,
    setFillColor,
    fontSize,
    setFontSize,
    fontFamily,
    setFontFamily,
    opacity,
    setOpacity,
  } = useToolStore();

  return (
    <div className="h-12 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-700 flex items-center justify-between px-4 z-30 relative">
      {/* Left: Title */}
      <div className="flex items-center gap-3">
        <div className="flex items-center gap-2">
          <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
            <span className="text-white text-xs font-bold">Q</span>
          </div>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange?.(e.target.value)}
            className="bg-transparent border-none outline-none text-sm font-medium text-gray-700 dark:text-gray-200 w-40 focus:ring-1 focus:ring-blue-500 rounded px-1"
            placeholder="Titulo do quadro"
          />
        </div>
      </div>

      {/* Center: Undo/Redo + Tool-specific options */}
      <div className="flex items-center gap-3">
        <UndoRedoButtons onUndo={onUndo} onRedo={onRedo} />

        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700" />

        {/* Tool-specific options */}
        {activeTool === ToolType.SHAPE && (
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500">Preenchimento:</label>
            <input
              type="color"
              value={fillColor === 'transparent' ? '#ffffff' : fillColor}
              onChange={(e) => setFillColor(e.target.value)}
              className="w-6 h-6 cursor-pointer border rounded bg-transparent"
            />
            <button
              onClick={() => setFillColor('transparent')}
              className={`text-xs px-2 py-1 rounded ${fillColor === 'transparent' ? 'bg-blue-100 dark:bg-blue-900 text-blue-600' : 'text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
            >
              Sem
            </button>
          </div>
        )}

        {activeTool === ToolType.TEXT && (
          <div className="flex items-center gap-2">
            <select
              value={fontFamily}
              onChange={(e) => setFontFamily(e.target.value)}
              className="text-xs bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 outline-none"
            >
              {FONT_FAMILIES.map((f) => (
                <option key={f} value={f}>{f}</option>
              ))}
            </select>
            <select
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="text-xs bg-transparent border border-gray-200 dark:border-gray-700 rounded-lg px-2 py-1 outline-none w-16"
            >
              {FONT_SIZES.map((s) => (
                <option key={s} value={s}>{s}px</option>
              ))}
            </select>
          </div>
        )}

        {(activeTool === ToolType.PEN || activeTool === ToolType.SHAPE) && (
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-500">Opacidade:</label>
            <input
              type="range"
              min="0.1"
              max="1"
              step="0.1"
              value={opacity}
              onChange={(e) => setOpacity(Number(e.target.value))}
              className="w-16 h-1 accent-blue-500"
            />
            <span className="text-xs text-gray-500 w-8">{Math.round(opacity * 100)}%</span>
          </div>
        )}
      </div>

      {/* Right: Zoom + Export + Theme */}
      <div className="flex items-center gap-2">
        <ZoomControls canvasRef={canvasRef} />
        <div className="w-px h-6 bg-gray-200 dark:bg-gray-700" />
        <ExportMenu onExportPNG={onExportPNG} onExportPDF={onExportPDF} onSave={onSave} />
        <button
          onClick={toggleTheme}
          className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          title={theme === 'light' ? 'Modo escuro' : 'Modo claro'}
        >
          {theme === 'light' ? (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="5" />
              <line x1="12" y1="1" x2="12" y2="3" />
              <line x1="12" y1="21" x2="12" y2="23" />
              <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
              <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
              <line x1="1" y1="12" x2="3" y2="12" />
              <line x1="21" y1="12" x2="23" y2="12" />
              <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
              <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
