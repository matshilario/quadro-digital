import { create } from 'zustand';

interface HistoryState {
  undoStack: string[];
  redoStack: string[];
  maxSize: number;
  canUndo: boolean;
  canRedo: boolean;
  pushState: (state: string) => void;
  undo: () => string | null;
  redo: () => string | null;
  clear: () => void;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  undoStack: [],
  redoStack: [],
  maxSize: 50,
  canUndo: false,
  canRedo: false,
  pushState: (state) => {
    const { undoStack, maxSize } = get();
    const newStack = [...undoStack, state];
    if (newStack.length > maxSize) newStack.shift();
    set({ undoStack: newStack, redoStack: [], canUndo: true, canRedo: false });
  },
  undo: () => {
    const { undoStack, redoStack } = get();
    if (undoStack.length < 2) return null;
    const current = undoStack[undoStack.length - 1];
    const previous = undoStack[undoStack.length - 2];
    set({
      undoStack: undoStack.slice(0, -1),
      redoStack: [...redoStack, current],
      canUndo: undoStack.length > 2,
      canRedo: true,
    });
    return previous;
  },
  redo: () => {
    const { undoStack, redoStack } = get();
    if (redoStack.length === 0) return null;
    const next = redoStack[redoStack.length - 1];
    set({
      undoStack: [...undoStack, next],
      redoStack: redoStack.slice(0, -1),
      canUndo: true,
      canRedo: redoStack.length > 1,
    });
    return next;
  },
  clear: () => set({ undoStack: [], redoStack: [], canUndo: false, canRedo: false }),
}));
