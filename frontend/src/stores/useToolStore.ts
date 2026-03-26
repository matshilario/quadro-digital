import { create } from 'zustand';
import { ToolType, ShapeType } from '@/types/tools';

interface ToolState {
  activeTool: ToolType;
  strokeColor: string;
  fillColor: string;
  strokeWidth: number;
  opacity: number;
  fontSize: number;
  fontFamily: string;
  activeShape: ShapeType;
  setTool: (tool: ToolType) => void;
  setStrokeColor: (color: string) => void;
  setFillColor: (color: string) => void;
  setStrokeWidth: (width: number) => void;
  setOpacity: (opacity: number) => void;
  setFontSize: (size: number) => void;
  setFontFamily: (family: string) => void;
  setActiveShape: (shape: ShapeType) => void;
}

export const useToolStore = create<ToolState>((set) => ({
  activeTool: ToolType.PEN,
  strokeColor: '#000000',
  fillColor: 'transparent',
  strokeWidth: 3,
  opacity: 1,
  fontSize: 24,
  fontFamily: 'Arial',
  activeShape: ShapeType.RECTANGLE,
  setTool: (tool) => set({ activeTool: tool }),
  setStrokeColor: (color) => set({ strokeColor: color }),
  setFillColor: (color) => set({ fillColor: color }),
  setStrokeWidth: (width) => set({ strokeWidth: width }),
  setOpacity: (opacity) => set({ opacity: opacity }),
  setFontSize: (size) => set({ fontSize: size }),
  setFontFamily: (family) => set({ fontFamily: family }),
  setActiveShape: (shape) => set({ activeShape: shape }),
}));
