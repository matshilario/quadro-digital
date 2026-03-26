'use client';

import { useState, useRef } from 'react';
import { useCardStore } from '@/stores/useCardStore';

interface CardBarProps {
  onSwitchCard: (cardId: string) => void;
  onGridToggle: () => void;
}

export default function CardBar({ onSwitchCard, onGridToggle }: CardBarProps) {
  const { cards, activeCardId, pinnedCardId, addCard, removeCard, renameCard, duplicateCard, togglePinCard } = useCardStore();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [contextMenu, setContextMenu] = useState<{ id: string; x: number; y: number } | null>(null);
  const barRef = useRef<HTMLDivElement>(null);

  const handleCardClick = (id: string) => {
    if (id !== activeCardId) {
      onSwitchCard(id);
    }
  };

  const handleDoubleClick = (id: string, name: string) => {
    setEditingId(id);
    setEditName(name);
  };

  const handleRenameSubmit = (id: string) => {
    if (editName.trim()) {
      renameCard(id, editName.trim());
    }
    setEditingId(null);
  };

  const handleContextMenu = (e: React.MouseEvent, id: string) => {
    e.preventDefault();
    setContextMenu({ id, x: e.clientX, y: e.clientY });
  };

  const handleAddCard = () => {
    const newId = addCard();
    onSwitchCard(newId);
  };

  const closeContextMenu = () => setContextMenu(null);

  return (
    <>
      <div
        ref={barRef}
        className="h-16 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 flex items-center gap-2 px-3 z-20 relative"
        onClick={closeContextMenu}
      >
        {/* Add card button */}
        <button
          onClick={handleAddCard}
          className="w-10 h-10 rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-600 flex items-center justify-center text-gray-400 hover:border-blue-400 hover:text-blue-500 transition-colors flex-shrink-0"
          title="Novo card"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <line x1="12" y1="5" x2="12" y2="19" />
            <line x1="5" y1="12" x2="19" y2="12" />
          </svg>
        </button>

        {/* Divider */}
        <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 flex-shrink-0" />

        {/* Cards list */}
        <div className="flex items-center gap-2 overflow-x-auto flex-1 py-1 scrollbar-thin">
          {cards.map((card, index) => (
            <button
              key={card.id}
              onClick={() => handleCardClick(card.id)}
              onDoubleClick={() => handleDoubleClick(card.id, card.name)}
              onContextMenu={(e) => handleContextMenu(e, card.id)}
              className={`
                relative flex-shrink-0 h-10 rounded-lg px-3 flex items-center gap-2
                transition-all duration-200 text-sm group min-w-[80px] max-w-[160px]
                ${card.id === activeCardId
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/25'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                }
                ${card.id === pinnedCardId ? 'ring-2 ring-amber-400' : ''}
              `}
            >
              {/* Card number */}
              <span className={`text-[10px] font-bold ${card.id === activeCardId ? 'text-blue-200' : 'text-gray-400 dark:text-gray-500'}`}>
                {index + 1}
              </span>

              {/* Card name or editing input */}
              {editingId === card.id ? (
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  onBlur={() => handleRenameSubmit(card.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleRenameSubmit(card.id);
                    if (e.key === 'Escape') setEditingId(null);
                  }}
                  className="bg-transparent border-none outline-none text-xs w-16 text-inherit"
                  autoFocus
                  onClick={(e) => e.stopPropagation()}
                />
              ) : (
                <span className="text-xs truncate">{card.name}</span>
              )}

              {/* Pin indicator */}
              {card.id === pinnedCardId && (
                <span className="text-amber-400 text-[10px]" title="Fixado">
                  📌
                </span>
              )}

              {/* Thumbnail preview on hover */}
              {card.thumbnail && (
                <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover:block z-50 pointer-events-none">
                  <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-1">
                    <img
                      src={card.thumbnail}
                      alt={card.name}
                      className="w-40 h-24 object-contain rounded"
                    />
                  </div>
                </div>
              )}
            </button>
          ))}
        </div>

        {/* Divider */}
        <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 flex-shrink-0" />

        {/* Grid view toggle */}
        <button
          onClick={onGridToggle}
          className="w-10 h-10 rounded-xl flex items-center justify-center text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors flex-shrink-0"
          title="Visao geral"
        >
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="7" height="7" />
            <rect x="14" y="3" width="7" height="7" />
            <rect x="3" y="14" width="7" height="7" />
            <rect x="14" y="14" width="7" height="7" />
          </svg>
        </button>
      </div>

      {/* Context menu */}
      {contextMenu && (
        <>
          <div className="fixed inset-0 z-50" onClick={closeContextMenu} />
          <div
            className="fixed z-50 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-1 min-w-[160px]"
            style={{ left: contextMenu.x, top: contextMenu.y - 10, transform: 'translateY(-100%)' }}
          >
            <button
              onClick={() => { handleDoubleClick(contextMenu.id, cards.find(c => c.id === contextMenu.id)?.name || ''); closeContextMenu(); }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
            >
              ✏️ Renomear
            </button>
            <button
              onClick={() => { duplicateCard(contextMenu.id); closeContextMenu(); }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
            >
              📋 Duplicar
            </button>
            <button
              onClick={() => { togglePinCard(contextMenu.id); closeContextMenu(); }}
              className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2"
            >
              {pinnedCardId === contextMenu.id ? '📌 Desafixar' : '📌 Fixar (PiP)'}
            </button>
            {cards.length > 1 && (
              <>
                <div className="h-px bg-gray-200 dark:bg-gray-700 my-1" />
                <button
                  onClick={() => { removeCard(contextMenu.id); closeContextMenu(); }}
                  className="w-full px-4 py-2 text-left text-sm hover:bg-red-50 dark:hover:bg-red-900/20 text-red-600 flex items-center gap-2"
                >
                  🗑️ Excluir
                </button>
              </>
            )}
          </div>
        </>
      )}
    </>
  );
}
