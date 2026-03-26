'use client';

import { useCardStore } from '@/stores/useCardStore';

interface CardGridViewProps {
  onSelectCard: (id: string) => void;
  onClose: () => void;
}

export default function CardGridView({ onSelectCard, onClose }: CardGridViewProps) {
  const { cards, activeCardId, pinnedCardId, removeCard, duplicateCard, togglePinCard } = useCardStore();

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center" onClick={onClose}>
      <div
        className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl w-[90vw] max-w-5xl max-h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex justify-between items-center p-5 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-200">
            Visao Geral — {cards.length} {cards.length === 1 ? 'card' : 'cards'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Grid */}
        <div className="flex-1 overflow-y-auto p-5">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {cards.map((card, index) => (
              <div
                key={card.id}
                className={`
                  group relative rounded-xl border-2 overflow-hidden cursor-pointer
                  transition-all duration-200 hover:shadow-lg hover:scale-[1.02]
                  ${card.id === activeCardId
                    ? 'border-blue-500 shadow-md shadow-blue-500/20'
                    : 'border-gray-200 dark:border-gray-700 hover:border-blue-300'
                  }
                  ${card.id === pinnedCardId ? 'ring-2 ring-amber-400 ring-offset-2 dark:ring-offset-gray-800' : ''}
                `}
                onClick={() => { onSelectCard(card.id); onClose(); }}
              >
                {/* Thumbnail */}
                <div className="aspect-video bg-gray-50 dark:bg-gray-900 flex items-center justify-center">
                  {card.thumbnail ? (
                    <img src={card.thumbnail} alt={card.name} className="w-full h-full object-contain" />
                  ) : (
                    <span className="text-gray-300 dark:text-gray-600 text-3xl font-bold">{index + 1}</span>
                  )}
                </div>

                {/* Footer */}
                <div className="p-2 bg-white dark:bg-gray-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5 min-w-0">
                    <span className="text-[10px] font-bold text-gray-400">{index + 1}</span>
                    <span className="text-xs text-gray-700 dark:text-gray-300 truncate">{card.name}</span>
                    {card.id === pinnedCardId && <span className="text-[10px]">📌</span>}
                  </div>

                  {/* Actions */}
                  <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={(e) => { e.stopPropagation(); togglePinCard(card.id); }}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-[10px]"
                      title={pinnedCardId === card.id ? 'Desafixar' : 'Fixar'}
                    >
                      📌
                    </button>
                    <button
                      onClick={(e) => { e.stopPropagation(); duplicateCard(card.id); }}
                      className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-[10px]"
                      title="Duplicar"
                    >
                      📋
                    </button>
                    {cards.length > 1 && (
                      <button
                        onClick={(e) => { e.stopPropagation(); removeCard(card.id); }}
                        className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20 text-[10px]"
                        title="Excluir"
                      >
                        🗑️
                      </button>
                    )}
                  </div>
                </div>

                {/* Active badge */}
                {card.id === activeCardId && (
                  <div className="absolute top-2 right-2 bg-blue-500 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                    Ativo
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
