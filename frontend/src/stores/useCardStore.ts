import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

export interface Card {
  id: string;
  name: string;
  canvasJson: string;
  thumbnail: string | null;
}

interface CardState {
  cards: Card[];
  activeCardId: string;
  pinnedCardId: string | null;
  isGridView: boolean;

  // Actions
  addCard: () => string;
  removeCard: (id: string) => void;
  renameCard: (id: string, name: string) => void;
  duplicateCard: (id: string) => string;
  setActiveCard: (id: string) => void;
  updateCardCanvas: (id: string, canvasJson: string) => void;
  updateCardThumbnail: (id: string, thumbnail: string) => void;
  reorderCards: (fromIndex: number, toIndex: number) => void;
  togglePinCard: (id: string) => void;
  unpinCard: () => void;
  setGridView: (open: boolean) => void;
}

const createDefaultCard = (index: number): Card => ({
  id: uuidv4(),
  name: `Card ${index}`,
  canvasJson: '{}',
  thumbnail: null,
});

const initialCard = createDefaultCard(1);

export const useCardStore = create<CardState>((set, get) => ({
  cards: [initialCard],
  activeCardId: initialCard.id,
  pinnedCardId: null,
  isGridView: false,

  addCard: () => {
    const { cards } = get();
    const newCard = createDefaultCard(cards.length + 1);
    set({ cards: [...cards, newCard], activeCardId: newCard.id });
    return newCard.id;
  },

  removeCard: (id) => {
    const { cards, activeCardId, pinnedCardId } = get();
    if (cards.length <= 1) return;
    const filtered = cards.filter((c) => c.id !== id);
    const updates: Partial<CardState> = { cards: filtered };
    if (activeCardId === id) {
      const idx = cards.findIndex((c) => c.id === id);
      updates.activeCardId = filtered[Math.min(idx, filtered.length - 1)].id;
    }
    if (pinnedCardId === id) {
      updates.pinnedCardId = null;
    }
    set(updates);
  },

  renameCard: (id, name) => {
    set({ cards: get().cards.map((c) => (c.id === id ? { ...c, name } : c)) });
  },

  duplicateCard: (id) => {
    const { cards } = get();
    const source = cards.find((c) => c.id === id);
    if (!source) return id;
    const newCard: Card = {
      id: uuidv4(),
      name: `${source.name} (copia)`,
      canvasJson: source.canvasJson,
      thumbnail: source.thumbnail,
    };
    const idx = cards.findIndex((c) => c.id === id);
    const newCards = [...cards];
    newCards.splice(idx + 1, 0, newCard);
    set({ cards: newCards, activeCardId: newCard.id });
    return newCard.id;
  },

  setActiveCard: (id) => {
    set({ activeCardId: id });
  },

  updateCardCanvas: (id, canvasJson) => {
    set({ cards: get().cards.map((c) => (c.id === id ? { ...c, canvasJson } : c)) });
  },

  updateCardThumbnail: (id, thumbnail) => {
    set({ cards: get().cards.map((c) => (c.id === id ? { ...c, thumbnail } : c)) });
  },

  reorderCards: (fromIndex, toIndex) => {
    const cards = [...get().cards];
    const [moved] = cards.splice(fromIndex, 1);
    cards.splice(toIndex, 0, moved);
    set({ cards });
  },

  togglePinCard: (id) => {
    const { pinnedCardId, activeCardId } = get();
    if (pinnedCardId === id) {
      set({ pinnedCardId: null });
    } else if (id !== activeCardId) {
      set({ pinnedCardId: id });
    }
  },

  unpinCard: () => {
    set({ pinnedCardId: null });
  },

  setGridView: (open) => {
    set({ isGridView: open });
  },
}));
