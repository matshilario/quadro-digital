import { ToolType } from '@/types/tools';
import { PenTool } from './PenTool';
import { EraserTool } from './EraserTool';
import { SelectionTool } from './SelectionTool';
import { ShapeTool } from './ShapeTool';
import { TextTool } from './TextTool';
import { ImageTool } from './ImageTool';
import type { CanvasTool } from '@/types/tools';

const toolInstances: Partial<Record<ToolType, CanvasTool>> = {};

export function getToolInstance(toolType: ToolType): CanvasTool {
  if (!toolInstances[toolType]) {
    switch (toolType) {
      case ToolType.PEN:
        toolInstances[toolType] = new PenTool();
        break;
      case ToolType.ERASER:
        toolInstances[toolType] = new EraserTool();
        break;
      case ToolType.SELECT:
        toolInstances[toolType] = new SelectionTool();
        break;
      case ToolType.SHAPE:
        toolInstances[toolType] = new ShapeTool();
        break;
      case ToolType.TEXT:
        toolInstances[toolType] = new TextTool();
        break;
      case ToolType.IMAGE:
        toolInstances[toolType] = new ImageTool();
        break;
      default:
        toolInstances[toolType] = new SelectionTool();
    }
  }
  return toolInstances[toolType]!;
}

export { PenTool, EraserTool, SelectionTool, ShapeTool, TextTool, ImageTool };
