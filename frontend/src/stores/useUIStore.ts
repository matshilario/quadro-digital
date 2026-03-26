import { create } from 'zustand';

interface UIState {
  theme: 'light' | 'dark';
  isEquationPanelOpen: boolean;
  isImagePanelOpen: boolean;
  isExportMenuOpen: boolean;
  zoomLevel: number;
  toggleTheme: () => void;
  setTheme: (theme: 'light' | 'dark') => void;
  setEquationPanelOpen: (open: boolean) => void;
  setImagePanelOpen: (open: boolean) => void;
  setExportMenuOpen: (open: boolean) => void;
  setZoomLevel: (zoom: number) => void;
}

export const useUIStore = create<UIState>((set) => ({
  theme: 'light',
  isEquationPanelOpen: false,
  isImagePanelOpen: false,
  isExportMenuOpen: false,
  zoomLevel: 1,
  toggleTheme: () => set((s) => ({ theme: s.theme === 'light' ? 'dark' : 'light' })),
  setTheme: (theme) => set({ theme }),
  setEquationPanelOpen: (open) => set({ isEquationPanelOpen: open }),
  setImagePanelOpen: (open) => set({ isImagePanelOpen: open }),
  setExportMenuOpen: (open) => set({ isExportMenuOpen: open }),
  setZoomLevel: (zoom) => set({ zoomLevel: zoom }),
}));
