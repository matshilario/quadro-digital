'use client';

import { useEffect, useRef, useState, useCallback } from 'react';

interface EquationPanelProps {
  isOpen: boolean;
  onClose: () => void;
  onInsert: (latex: string) => void;
  initialLatex?: string;
}

export default function EquationPanel({ isOpen, onClose, onInsert, initialLatex = '' }: EquationPanelProps) {
  const mathFieldRef = useRef<any>(null);
  const [latex, setLatex] = useState(initialLatex);
  const [preview, setPreview] = useState('');
  const [mathliveLoaded, setMathliveLoaded] = useState(false);
  const [katexLoaded, setKatexLoaded] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    // Dynamically load MathLive
    import('mathlive').then((ml) => {
      setMathliveLoaded(true);
    });
    // Dynamically load KaTeX for preview
    import('katex').then((katex) => {
      setKatexLoaded(true);
    });
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || !katexLoaded || !latex) {
      setPreview('');
      return;
    }
    import('katex').then((katex) => {
      try {
        const html = katex.default.renderToString(latex, {
          displayMode: true,
          throwOnError: false,
        });
        setPreview(html);
      } catch {
        setPreview('<span style="color:red">Erro na equacao</span>');
      }
    });
  }, [latex, isOpen, katexLoaded]);

  useEffect(() => {
    if (isOpen) {
      setLatex(initialLatex);
    }
  }, [isOpen, initialLatex]);

  const handleInsert = useCallback(() => {
    if (latex.trim()) {
      onInsert(latex);
      onClose();
    }
  }, [latex, onInsert, onClose]);

  if (!isOpen) return null;

  // Common math templates
  const templates = [
    { label: 'Fracao', latex: '\\frac{a}{b}' },
    { label: 'Raiz', latex: '\\sqrt{x}' },
    { label: 'Potencia', latex: 'x^{2}' },
    { label: 'Indice', latex: 'x_{i}' },
    { label: 'Integral', latex: '\\int_{a}^{b} f(x)\\,dx' },
    { label: 'Somatorio', latex: '\\sum_{i=1}^{n} x_i' },
    { label: 'Limite', latex: '\\lim_{x \\to \\infty}' },
    { label: 'Matriz 2x2', latex: '\\begin{pmatrix} a & b \\\\ c & d \\end{pmatrix}' },
  ];

  const greekLetters = [
    { label: 'alpha', latex: '\\alpha' },
    { label: 'beta', latex: '\\beta' },
    { label: 'gamma', latex: '\\gamma' },
    { label: 'delta', latex: '\\delta' },
    { label: 'theta', latex: '\\theta' },
    { label: 'lambda', latex: '\\lambda' },
    { label: 'pi', latex: '\\pi' },
    { label: 'sigma', latex: '\\sigma' },
    { label: 'omega', latex: '\\omega' },
    { label: 'phi', latex: '\\phi' },
  ];

  return (
    <div className="fixed right-0 top-12 bottom-0 w-[400px] bg-white dark:bg-gray-800 shadow-2xl border-l border-gray-200 dark:border-gray-700 z-40 flex flex-col transform transition-transform duration-300">
      {/* Header */}
      <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
        <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Editor de Equacoes</h3>
        <button
          onClick={onClose}
          className="p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="18" y1="6" x2="6" y2="18" />
            <line x1="6" y1="6" x2="18" y2="18" />
          </svg>
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {/* MathLive Editor */}
        <div>
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 block">
            Digite sua equacao:
          </label>
          {mathliveLoaded ? (
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-2 bg-white dark:bg-gray-900">
              <math-field
                ref={mathFieldRef}
                onInput={(e: any) => {
                  const value = e.target?.getValue?.('latex') || e.target?.value || '';
                  setLatex(value);
                }}
                style={{
                  width: '100%',
                  minHeight: '60px',
                  fontSize: '20px',
                  border: 'none',
                  outline: 'none',
                }}
              >
                {initialLatex}
              </math-field>
            </div>
          ) : (
            <div className="border border-gray-200 dark:border-gray-700 rounded-xl p-4 animate-pulse bg-gray-100 dark:bg-gray-900">
              <div className="h-12 bg-gray-200 dark:bg-gray-800 rounded" />
            </div>
          )}
        </div>

        {/* LaTeX raw input */}
        <div>
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 block">
            LaTeX (opcional):
          </label>
          <input
            type="text"
            value={latex}
            onChange={(e) => setLatex(e.target.value)}
            className="w-full px-3 py-2 text-sm font-mono border border-gray-200 dark:border-gray-700 rounded-lg bg-gray-50 dark:bg-gray-900 outline-none focus:ring-2 focus:ring-blue-500"
            placeholder="\frac{a}{b}"
          />
        </div>

        {/* Preview */}
        {preview && (
          <div>
            <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 block">
              Preview:
            </label>
            <div
              className="p-4 border border-gray-200 dark:border-gray-700 rounded-xl bg-white dark:bg-gray-900 flex items-center justify-center min-h-[60px]"
              dangerouslySetInnerHTML={{ __html: preview }}
            />
          </div>
        )}

        {/* Templates */}
        <div>
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 block">
            Modelos comuns:
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {templates.map((t) => (
              <button
                key={t.label}
                onClick={() => setLatex(t.latex)}
                className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 transition-colors text-left"
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>

        {/* Greek letters */}
        <div>
          <label className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2 block">
            Letras gregas:
          </label>
          <div className="flex flex-wrap gap-1">
            {greekLetters.map((g) => (
              <button
                key={g.label}
                onClick={() => setLatex((prev) => prev + g.latex)}
                className="px-2 py-1 text-xs rounded-lg border border-gray-200 dark:border-gray-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 hover:border-blue-300 transition-colors font-serif"
                title={g.label}
              >
                {g.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700 flex gap-2">
        <button
          onClick={onClose}
          className="flex-1 py-2 px-4 rounded-xl border border-gray-200 dark:border-gray-700 text-sm hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
        >
          Cancelar
        </button>
        <button
          onClick={handleInsert}
          disabled={!latex.trim()}
          className="flex-1 py-2 px-4 rounded-xl bg-blue-500 text-white text-sm font-medium hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Inserir
        </button>
      </div>
    </div>
  );
}
