'use client';

import { useToolStore } from '@/stores/useToolStore';
import { ToolType } from '@/types/tools';

interface ToolButtonProps {
  tool: ToolType;
  icon: React.ReactNode;
  label: string;
  shortcut?: string;
  onClick?: () => void;
}

export default function ToolButton({ tool, icon, label, shortcut, onClick }: ToolButtonProps) {
  const { activeTool, setTool } = useToolStore();
  const isActive = activeTool === tool;

  const handleClick = () => {
    if (onClick) {
      onClick();
    }
    setTool(tool);
  };

  return (
    <button
      onClick={handleClick}
      className={`
        w-10 h-10 rounded-xl flex items-center justify-center
        transition-all duration-200 relative group
        ${isActive
          ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
          : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
        }
      `}
      title={`${label}${shortcut ? ` (${shortcut})` : ''}`}
    >
      {icon}
      <span className="absolute left-full ml-3 px-2 py-1 rounded-md bg-gray-800 text-white text-xs whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-50">
        {label}
        {shortcut && <span className="ml-1 text-gray-400">({shortcut})</span>}
      </span>
    </button>
  );
}
