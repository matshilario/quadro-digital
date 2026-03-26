'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import type * as fabric from 'fabric';
import FabricCanvas from './FabricCanvas';
import Toolbar from '../toolbar/Toolbar';
import TopBar from '../topbar/TopBar';
import ImageUploadPanel from '../panels/ImageUploadPanel';
import EquationPanel from '../panels/EquationPanel';
import CardBar from '../cards/CardBar';
import CardPiP from '../cards/CardPiP';
import CardGridView from '../cards/CardGridView';
import { useHistory } from '@/hooks/useHistory';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useUIStore } from '@/stores/useUIStore';
import { useToolStore } from '@/stores/useToolStore';
import { useCardStore } from '@/stores/useCardStore';
import { useHistoryStore } from '@/stores/useHistoryStore';
import { ToolType } from '@/types/tools';
import { ImageTool } from '@/lib/fabric/tools/ImageTool';
import { exportAsPNG, exportAsPDF } from '@/lib/fabric/canvasExporter';
import { placeEquationOnCanvas } from '@/lib/math/placeEquationOnCanvas';

export default function WhiteboardEditor() {
  const canvasRef = useRef<fabric.Canvas | null>(null);
  const { undo, redo } = useHistory(canvasRef);
  const { theme, isEquationPanelOpen, setEquationPanelOpen, isImagePanelOpen, setImagePanelOpen } = useUIStore();
  const setTool = useToolStore((s) => s.setTool);
  const { activeCardId, isGridView, setGridView, updateCardCanvas, updateCardThumbnail, setActiveCard, cards } = useCardStore();

  const [title, setTitle] = useState('Novo Quadro');
  const [editingEquationLatex, setEditingEquationLatex] = useState('');
  const switchingRef = useRef(false);

  // Save current card's canvas state
  const saveCurrentCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || switchingRef.current) return;
    const json = JSON.stringify(canvas.toJSON());
    updateCardCanvas(activeCardId, json);
    // Generate thumbnail
    try {
      const thumb = canvas.toDataURL({ format: 'png', quality: 0.3, multiplier: 0.2 });
      updateCardThumbnail(activeCardId, thumb);
    } catch {
      // ignore thumbnail errors
    }
  }, [activeCardId, updateCardCanvas, updateCardThumbnail]);

  // Auto-save current card periodically
  useEffect(() => {
    const interval = setInterval(saveCurrentCard, 2000);
    return () => clearInterval(interval);
  }, [saveCurrentCard]);

  // Switch card handler
  const handleSwitchCard = useCallback((newCardId: string) => {
    const canvas = canvasRef.current;
    if (!canvas || newCardId === activeCardId) return;

    switchingRef.current = true;

    // Save current card
    const currentJson = JSON.stringify(canvas.toJSON());
    updateCardCanvas(activeCardId, currentJson);
    try {
      const thumb = canvas.toDataURL({ format: 'png', quality: 0.3, multiplier: 0.2 });
      updateCardThumbnail(activeCardId, thumb);
    } catch { /* ignore */ }

    // Load new card
    setActiveCard(newCardId);
    const newCard = useCardStore.getState().cards.find((c) => c.id === newCardId);
    const jsonToLoad = newCard?.canvasJson || '{}';

    if (jsonToLoad && jsonToLoad !== '{}') {
      canvas.loadFromJSON(JSON.parse(jsonToLoad)).then(() => {
        canvas.requestRenderAll();
        switchingRef.current = false;
        // Reset history for the new card
        useHistoryStore.getState().clear();
        useHistoryStore.getState().pushState(JSON.stringify(canvas.toJSON()));
      });
    } else {
      canvas.clear();
      canvas.backgroundColor = theme === 'dark' ? '#1a1a2e' : '#ffffff';
      canvas.requestRenderAll();
      switchingRef.current = false;
      useHistoryStore.getState().clear();
      useHistoryStore.getState().pushState(JSON.stringify(canvas.toJSON()));
    }
  }, [activeCardId, setActiveCard, updateCardCanvas, updateCardThumbnail, theme]);

  // Keyboard shortcuts for card navigation
  useEffect(() => {
    const handleCardNav = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey)) return;
      const cardsList = useCardStore.getState().cards;
      const currentIdx = cardsList.findIndex((c) => c.id === activeCardId);

      if (e.key === 'ArrowRight' && currentIdx < cardsList.length - 1) {
        e.preventDefault();
        handleSwitchCard(cardsList[currentIdx + 1].id);
      } else if (e.key === 'ArrowLeft' && currentIdx > 0) {
        e.preventDefault();
        handleSwitchCard(cardsList[currentIdx - 1].id);
      }
    };
    window.addEventListener('keydown', handleCardNav);
    return () => window.removeEventListener('keydown', handleCardNav);
  }, [activeCardId, handleSwitchCard]);

  // Keyboard shortcuts
  useKeyboardShortcuts({
    canvasRef,
    onUndo: undo,
    onRedo: redo,
  });

  // Theme effect
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const canvas = canvasRef.current;
    if (canvas) {
      canvas.backgroundColor = theme === 'dark' ? '#1a1a2e' : '#ffffff';
      canvas.requestRenderAll();
    }
  }, [theme]);

  // Handle double-click on equation objects to re-edit
  useEffect(() => {
    const checkCanvas = setInterval(() => {
      const canvas = canvasRef.current;
      if (!canvas) return;
      clearInterval(checkCanvas);

      canvas.on('mouse:dblclick', (e: any) => {
        const obj = e.target;
        if (obj && obj.data?.type === 'equation') {
          setEditingEquationLatex(obj.data.latex || '');
          setEquationPanelOpen(true);
          canvas.remove(obj);
          canvas.requestRenderAll();
        }
      });
    }, 500);

    return () => clearInterval(checkCanvas);
  }, [setEquationPanelOpen]);

  // Export handlers
  const handleExportPNG = useCallback(() => {
    const canvas = canvasRef.current;
    if (canvas) exportAsPNG(canvas, `${title || 'quadro-digital'}.png`);
  }, [title]);

  const handleExportPDF = useCallback(async () => {
    const canvas = canvasRef.current;
    if (canvas) await exportAsPDF(canvas, `${title || 'quadro-digital'}.pdf`);
  }, [title]);

  // Image upload handler
  const handleImageUpload = useCallback(async (file: File) => {
    const canvas = canvasRef.current;
    if (canvas) {
      await ImageTool.addImageFromFile(canvas, file);
      setTool(ToolType.SELECT);
    }
  }, [setTool]);

  // Equation insert handler
  const handleEquationInsert = useCallback(async (latex: string) => {
    const canvas = canvasRef.current;
    if (canvas) {
      await placeEquationOnCanvas(canvas, latex);
      setTool(ToolType.SELECT);
      setEditingEquationLatex('');
    }
  }, [setTool]);

  return (
    <div className={`h-screen flex flex-col ${theme === 'dark' ? 'dark' : ''}`}>
      <TopBar
        canvasRef={canvasRef}
        onUndo={undo}
        onRedo={redo}
        onExportPNG={handleExportPNG}
        onExportPDF={handleExportPDF}
        title={title}
        onTitleChange={setTitle}
      />

      <div className="flex-1 relative overflow-hidden">
        <Toolbar
          onImageUpload={() => setImagePanelOpen(true)}
          onEquationOpen={() => {
            setEditingEquationLatex('');
            setEquationPanelOpen(true);
          }}
        />
        <FabricCanvas canvasRef={canvasRef} />
        <CardPiP />
      </div>

      {/* Card navigation bar */}
      <CardBar
        onSwitchCard={handleSwitchCard}
        onGridToggle={() => setGridView(!isGridView)}
      />

      {/* Grid overview */}
      {isGridView && (
        <CardGridView
          onSelectCard={handleSwitchCard}
          onClose={() => setGridView(false)}
        />
      )}

      {/* Panels */}
      <ImageUploadPanel
        isOpen={isImagePanelOpen}
        onClose={() => setImagePanelOpen(false)}
        onFileSelect={handleImageUpload}
      />

      <EquationPanel
        isOpen={isEquationPanelOpen}
        onClose={() => {
          setEquationPanelOpen(false);
          setEditingEquationLatex('');
        }}
        onInsert={handleEquationInsert}
        initialLatex={editingEquationLatex}
      />
    </div>
  );
}
