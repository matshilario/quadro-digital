import { ToolType } from '@/types/tools';

export const TOOL_SHORTCUTS: Record<string, ToolType> = {
  'v': ToolType.SELECT,
  'p': ToolType.PEN,
  'b': ToolType.PEN,
  'e': ToolType.ERASER,
  't': ToolType.TEXT,
  's': ToolType.SHAPE,
  'i': ToolType.IMAGE,
  'm': ToolType.EQUATION,
};
