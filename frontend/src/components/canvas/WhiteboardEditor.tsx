'use client';

import { useRef, useState, useCallback, useEffect } from 'react';
import type * as fabric from 'fabric';
import FabricCanvas from './FabricCanvas';
import Toolbar from '../toolbar/Toolbar';
import TopBar from '../topbar/TopBar';
import ImageUploadPanel from '../panels/ImageUploadPanel';
import EquationPanel from '../panels/EquationPanel';
import { useHistory } from '@/hooks/useHistory';
import { useKeyboardShortcuts } from '@/hooks/useKeyboardShortcuts';
import { useUIStore } from '@/stores/useUIStore';
import { useToolStore } from '@/stores/useToolStore';
import { ToolType } from '@/types/tools';
import { ImageTool } from '@/lib/fabric/tools/ImageTool';
import { exportAsPNG, exportAsPDF } from '@/lib/fabric/canvasExporter';
import { placeEquationOnCanvas } from '@/lib/math/placeEquationOnCanvas';

export default function WhiteboardEditor() {
  const canvasRef = useRef<fabric.Canvas | null>(null);
  const { undo, redo } = useHistory(canvasRef);
  const { theme, isEquationPanelOpen, setEquationPanelOpen, isImagePanelOpen, setImagePanelOpen } = useUIStore();
  const setTool = useToolStore((s) => s.setTool);

  const [title, setTitle] = useState('Novo Quadro');
  const [editingEquationLatex, setEditingEquationLatex] = useState('');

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
    // Update canvas background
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
      </div>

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
